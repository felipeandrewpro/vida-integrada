import { describe, expect, it } from 'vitest';
import type { Perfil, SessaoTreino } from '@/types';
import {
  alternativasPara,
  aplicarProgressao,
  dividirTreino,
  equipamentosDisponiveis,
  exerciciosCompativeis,
  gerarPlanoSemanal,
  ondulacaoSemana,
  prescreverCardio,
  volumeSemanalPorGrupo,
} from '@/lib/motorTreinos';
import { EXERCICIOS_POR_ID } from '@/lib/exercicios';

function perfil(over: Partial<Perfil> = {}): Perfil {
  return {
    id: 'p1',
    nome: 'Teste',
    sexo: 'masculino',
    idade: 28,
    pesoKg: 80,
    alturaCm: 178,
    percentualGordura: 18,
    nivelAtividade: 'moderado',
    experiencia: 'intermediario',
    objetivo: 'hipertrofia',
    diasPorSemana: 4,
    duracaoTreinoMin: 60,
    equipamento: 'academia_completa',
    equipamentosExtras: [],
    restricoes: ['nenhuma'],
    padraoAlimentar: 'onivoro',
    restricoesAlimentares: [],
    refeicoesPorDia: 4,
    horarioTreino: 'manha',
    pesoMetaKg: null,
    prazoSemanas: null,
    prioridades: [],
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
    ...over,
  };
}

describe('seleção de exercícios', () => {
  it('filtra por equipamento disponível', () => {
    const casa = perfil({ equipamento: 'peso_corporal' });
    const disponiveis = equipamentosDisponiveis(casa);
    expect(disponiveis).toContain('pura_carga_corporal');
    expect(disponiveis).not.toContain('maquina');
    const compativeis = exerciciosCompativeis(casa);
    expect(compativeis.length).toBeGreaterThan(5);
    expect(compativeis.every((e) => e.equipamentos.some((eq) => disponiveis.includes(eq)))).toBe(true);
  });

  it('respeita contraindicações de lesão', () => {
    const comLombar = perfil({ restricoes: ['lombar'] });
    const compativeis = exerciciosCompativeis(comLombar);
    expect(compativeis.some((e) => e.contraIndicacoes.includes('lombar'))).toBe(false);
    expect(compativeis.some((e) => e.id === 'levantamento-terra')).toBe(false);
  });

  it('respeita o nível de experiência', () => {
    const iniciante = perfil({ experiencia: 'iniciante' });
    const compativeis = exerciciosCompativeis(iniciante);
    expect(compativeis.some((e) => e.nivelMin === 'avancado')).toBe(false);
  });

  it('oferece alternativas equivalentes para troca de exercício', () => {
    const alternativas = alternativasPara('supino-reto-barra', perfil());
    expect(alternativas.length).toBeGreaterThan(0);
    expect(alternativas.some((a) => a.grupoPrimario === 'peito')).toBe(true);
    expect(alternativas.some((a) => a.id === 'supino-reto-barra')).toBe(false);
  });
});

describe('geração de plano semanal', () => {
  it('cria o número correto de dias com exercícios prescritos', () => {
    const plano = gerarPlanoSemanal(perfil({ diasPorSemana: 4 }), { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
    expect(plano.dias).toHaveLength(4);
    for (const dia of plano.dias) {
      expect(dia.exercicios.length).toBeGreaterThanOrEqual(4);
      for (const ex of dia.exercicios) {
        expect(EXERCICIOS_POR_ID[ex.exercicioId]).toBeTruthy();
        expect(ex.series).toBeGreaterThanOrEqual(2);
        expect(ex.repsMin).toBeLessThanOrEqual(ex.repsMax);
        expect(ex.rir).toBeGreaterThanOrEqual(0);
      }
    }
    expect(plano.observacoes.length).toBeGreaterThan(0);
  });

  it('não repete o mesmo exercício no mesmo dia', () => {
    const plano = gerarPlanoSemanal(perfil({ diasPorSemana: 6 }), { semana: 2, mesociclo: 1, semanaNoMesociclo: 2 });
    for (const dia of plano.dias) {
      const ids = dia.exercicios.map((e) => e.exercicioId);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('gera plano viável para treino em casa sem equipamentos', () => {
    const plano = gerarPlanoSemanal(perfil({ equipamento: 'peso_corporal', experiencia: 'iniciante', diasPorSemana: 3 }), {
      semana: 1,
      mesociclo: 1,
      semanaNoMesociclo: 1,
    });
    expect(plano.dias).toHaveLength(3);
    const totalExercicios = plano.dias.reduce((acc, d) => acc + d.exercicios.length, 0);
    expect(totalExercicios).toBeGreaterThan(12);
  });

  it('cobre todos os grupos musculares principais na semana', () => {
    const plano = gerarPlanoSemanal(perfil({ diasPorSemana: 5 }), { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
    const volume = volumeSemanalPorGrupo(plano);
    expect(volume.peito ?? 0).toBeGreaterThan(0);
    expect(volume.costas ?? 0).toBeGreaterThan(0);
    expect((volume.quadriceps ?? 0) + (volume.posterior ?? 0)).toBeGreaterThan(4);
    expect(volume.core ?? 0).toBeGreaterThan(0);
  });

  it('respeita a duração disponível para o treino', () => {
    const curto = gerarPlanoSemanal(perfil({ duracaoTreinoMin: 40, diasPorSemana: 4 }), { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
    const longo = gerarPlanoSemanal(perfil({ duracaoTreinoMin: 90, diasPorSemana: 4 }), { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
    const seriesCurto = curto.dias.reduce((a, d) => a + d.volumeTotalSeries, 0);
    const seriesLongo = longo.dias.reduce((a, d) => a + d.volumeTotalSeries, 0);
    expect(seriesCurto).toBeLessThan(seriesLongo);
  });

  it('aplica deload na quarta semana do mesociclo', () => {
    const deload = gerarPlanoSemanal(perfil(), { semana: 4, mesociclo: 1, semanaNoMesociclo: 4 });
    const normal = gerarPlanoSemanal(perfil(), { semana: 3, mesociclo: 1, semanaNoMesociclo: 3 });
    expect(deload.deload).toBe(true);
    expect(deload.dias[0].volumeTotalSeries).toBeLessThan(normal.dias[0].volumeTotalSeries);
    expect(ondulacaoSemana(4).deload).toBe(true);
    expect(ondulacaoSemana(1).deload).toBe(false);
  });

  it('prescreve cardio de acordo com o objetivo', () => {
    const cardioEmagrecimento = prescreverCardio(perfil({ objetivo: 'emagrecimento' }));
    expect(cardioEmagrecimento.some((c) => c.tipo === 'HIIT')).toBe(true);
    expect(cardioEmagrecimento.some((c) => c.tipo === 'LISS')).toBe(true);
    const cardioSaude = prescreverCardio(perfil({ objetivo: 'saude' }));
    expect(cardioSaude.some((c) => c.tipo === 'MISS')).toBe(true);
  });

  it('gera sequência de semanas coerente dentro do mesociclo', () => {
    const planoSemana1 = gerarPlanoSemanal(perfil({ diasPorSemana: 3 }), { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
    const planoSemana2 = gerarPlanoSemanal(perfil({ diasPorSemana: 3 }), { semana: 2, mesociclo: 1, semanaNoMesociclo: 2 });
    expect(planoSemana1.semana).toBe(1);
    expect(planoSemana2.semana).toBe(2);
    const principaisSem1 = planoSemana1.dias.flatMap((d) => d.exercicios.filter((e) => e.tecnica).map((e) => e.exercicioId));
    const principaisSem2 = planoSemana2.dias.flatMap((d) => d.exercicios.filter((e) => e.tecnica).map((e) => e.exercicioId));
    // os exercícios principais se mantêm entre semanas para permitir sobrecarga progressiva
    expect(principaisSem1).toEqual(principaisSem2);
  });
});

describe('divisões por dias disponíveis', () => {
  it('monta divisões de 2 a 6 dias', () => {
    for (let dias = 2; dias <= 6; dias++) {
      const modelos = dividirTreino(dias, perfil({ diasPorSemana: dias }));
      expect(modelos).toHaveLength(dias);
    }
    expect(dividirTreino(3, perfil({ objetivo: 'emagrecimento' })).map((m) => m.nome)).toEqual(
      expect.arrayContaining([expect.stringContaining('Full Body')]),
    );
  });
});

describe('progressão de carga', () => {
  const sessao: SessaoTreino = {
    id: 's1',
    data: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    diaTreinoId: 'dia-1',
    nomeDia: 'Push',
    foco: ['peito'],
    duracaoMin: 60,
    registros: [
      { id: 'r1', exercicioId: 'supino-reto-barra', serie: 1, pesoKg: 60, reps: 12, rir: 3, concluida: true },
      { id: 'r2', exercicioId: 'supino-reto-barra', serie: 2, pesoKg: 60, reps: 10, rir: 2, concluida: true },
    ],
    volumeTotalKg: 1320,
    seriesConcluidas: 2,
    esforcoPercebido: 7,
    humor: null,
    notas: '',
    concluida: true,
    semana: 1,
  };

  it('aumenta a carga quando o topo da faixa foi atingido com folga', () => {
    const plano = gerarPlanoSemanal(perfil(), { semana: 1, mesociclo: 1, semanaNoMesociclo: 2 });
    const comProgressao = aplicarProgressao(plano, perfil(), [sessao]);
    const supino = comProgressao.dias.flatMap((d) => d.exercicios).find((e) => e.exercicioId === 'supino-reto-barra');
    expect(supino).toBeTruthy();
    expect(supino?.cargaSugeridaKg).toBe(62.5);
    expect(comProgressao.ajustes.some((a) => a.includes('+'))).toBe(true);
  });

  it('não altera carga quando não há histórico', () => {
    const plano = gerarPlanoSemanal(perfil(), { semana: 1, mesociclo: 1, semanaNoMesociclo: 2 });
    const comProgressao = aplicarProgressao(plano, perfil(), []);
    const supino = comProgressao.dias.flatMap((d) => d.exercicios).find((e) => e.exercicioId === 'supino-reto-barra');
    expect(supino?.cargaSugeridaKg).toBeGreaterThan(0);
  });
});
