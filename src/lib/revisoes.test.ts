import { describe, expect, it } from 'vitest';
import type { CheckIn, MetasNutricionais, Perfil, PlanoSemanal, RegistroAlimentar, RegistroPeso, SessaoTreino } from '@/types';
import { calcularMetas } from '@/lib/calculadoras';
import { aplicarAjusteCalorico, ajusteCaloricoDaRevisao, gerarRevisaoMensal, gerarRevisaoSemanal, revisaoMensalPendente, revisaoSemanalPendente } from '@/lib/revisoes';
import { gerarPlanoSemanal } from '@/lib/motorTreinos';
import { registrarAlimento } from '@/lib/motorNutricional';
import { ALIMENTOS_POR_ID } from '@/lib/alimentos';
import { calcularSequencia, pesosPorSemana, previsaoMeta, recordesPessoais } from '@/lib/estatisticas';

const perfilBase: Perfil = {
  id: 'p1',
  nome: 'Carlos',
  sexo: 'masculino',
  idade: 38,
  pesoKg: 94,
  alturaCm: 178,
  percentualGordura: 28,
  nivelAtividade: 'leve',
  experiencia: 'iniciante',
  objetivo: 'emagrecimento',
  diasPorSemana: 4,
  duracaoTreinoMin: 60,
  equipamento: 'academia_completa',
  equipamentosExtras: [],
  restricoes: ['nenhuma'],
  padraoAlimentar: 'onivoro',
  restricoesAlimentares: [],
  refeicoesPorDia: 4,
  horarioTreino: 'noite',
  pesoMetaKg: 85,
  prazoSemanas: 20,
  prioridades: [],
  criadoEm: new Date().toISOString(),
  atualizadoEm: new Date().toISOString(),
};

const diasAtras = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

function sessoesExemplo(quantidade: number, volumePorSessao = 6000): SessaoTreino[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: `s${i}`,
    data: diasAtras(i),
    diaTreinoId: 'dia-1',
    nomeDia: 'Upper',
    foco: ['peito'],
    duracaoMin: 60,
    registros: [
      { id: `r${i}-1`, exercicioId: 'supino-reto-barra', serie: 1, pesoKg: 60 + i, reps: 8, rir: 2, concluida: true },
      { id: `r${i}-2`, exercicioId: 'supino-reto-barra', serie: 2, pesoKg: 60 + i, reps: 8, rir: 2, concluida: true },
    ],
    volumeTotalKg: volumePorSessao,
    seriesConcluidas: 12,
    esforcoPercebido: 8,
    humor: null,
    notas: '',
    concluida: true,
    semana: 1,
  }));
}

function registrosExemplo(dias: number, kcalPorDia: number, proteinaPorDia: number): RegistroAlimentar[] {
  const registros: RegistroAlimentar[] = [];
  for (let i = 0; i < dias; i++) {
    const data = diasAtras(i);
    registros.push({
      id: `rfa-${i}`,
      data,
      refeicao: 'Almoço',
      alimentoId: 'frango-peito',
      nome: 'Peito de frango',
      gramas: 200,
      kcal: Math.round(kcalPorDia * 0.6),
      proteina: Math.round(proteinaPorDia * 0.6),
      carbo: 40,
      gordura: 12,
      fibra: 4,
      origem: 'busca',
    });
    registros.push({
      id: `rfb-${i}`,
      data,
      refeicao: 'Jantar',
      alimentoId: 'arroz-integral',
      nome: 'Arroz integral',
      gramas: 200,
      kcal: Math.round(kcalPorDia * 0.4),
      proteina: proteinaPorDia - Math.round(proteinaPorDia * 0.6),
      carbo: 50,
      gordura: 6,
      fibra: 3,
      origem: 'busca',
    });
  }
  return registros;
}

function pesosExemplo(valores: number[]): RegistroPeso[] {
  return valores.map((pesoKg, i) => ({ id: `p${i}`, data: diasAtras((valores.length - 1 - i) * 2), pesoKg }));
}

/** Série de peso distribuída ao longo de 28 dias (para revisões mensais). */
function pesosDoMes(inicial: number, final: number, registros = 15): RegistroPeso[] {
  return Array.from({ length: registros }, (_, i) => ({
    id: `pm${i}`,
    data: diasAtras(Math.round(((registros - 1 - i) / (registros - 1)) * 27)),
    pesoKg: Math.round((inicial + ((final - inicial) * i) / (registros - 1)) * 10) / 10,
  }));
}

function plano(perfil = perfilBase): PlanoSemanal {
  return gerarPlanoSemanal(perfil, { semana: 1, mesociclo: 1, semanaNoMesociclo: 1 });
}

describe('pendências de revisão', () => {
  it('sinaliza primeira revisão pendente', () => {
    const resultado = revisaoSemanalPendente({ ultimaRevisaoSemanal: null, preferencias: { tema: 'escuro', unidades: 'metrico', notificacoesTreino: true, notificacoesAgua: false, notificacoesRefeicao: false, revisaoSemanalDia: 1, honrarRestricoes: true } });
    expect(resultado.pendente).toBe(true);
  });

  it('não sinaliza quando a revisão foi feita hoje', () => {
    const resultado = revisaoSemanalPendente({ ultimaRevisaoSemanal: diasAtras(1), preferencias: { tema: 'escuro', unidades: 'metrico', notificacoesTreino: true, notificacoesAgua: false, notificacoesRefeicao: false, revisaoSemanalDia: 1, honrarRestricoes: true } });
    expect(resultado.pendente).toBe(false);
  });

  it('sinaliza revisão mensal após 28 dias', () => {
    expect(revisaoMensalPendente({ ultimaRevisaoMensal: diasAtras(30) }).pendente).toBe(true);
    expect(revisaoMensalPendente({ ultimaRevisaoMensal: diasAtras(10) }).pendente).toBe(false);
  });
});

describe('revisão semanal', () => {
  const metas = calcularMetas(perfilBase);

  function gerar(opcoes: { sessoes?: SessaoTreino[]; pesos?: RegistroPeso[]; registros?: RegistroAlimentar[]; perfil?: Perfil; checkins?: CheckIn[] }) {
    const perfil = opcoes.perfil ?? perfilBase;
    return gerarRevisaoSemanal({
      perfil,
      metas,
      plano: plano(perfil),
      sessoes: opcoes.sessoes ?? sessoesExemplo(4),
      registros: opcoes.registros ?? registrosExemplo(7, metas.calorias, metas.proteinaG),
      pesos: opcoes.pesos ?? pesosExemplo([94, 93.8, 93.5, 93.2, 93, 92.8]),
      medidas: [],
      hidratacao: Array.from({ length: 7 }, (_, i) => ({ data: diasAtras(i), ml: metas.aguaMl })),
      checkins: opcoes.checkins ?? [],
      revisoes: [],
    });
  }

  it('reconhece uma semana bem executada', () => {
    const checkin = gerar({});
    expect(checkin.tipo).toBe('semanal');
    expect(checkin.aderenciaTreino).toBeGreaterThanOrEqual(85);
    expect(checkin.resumo).toContain('Semana avaliada');
    expect(checkin.decisoes.length).toBeGreaterThan(0);
    expect(checkin.volumeTotalKg).toBeGreaterThan(0);
  });

  it('detecta perda de peso acelerada e manda aumentar calorias', () => {
    const checkin = gerar({ pesos: pesosExemplo([94, 93, 92, 91, 90, 89]) });
    expect(checkin.variacaoPesoKg).toBeLessThan(-0.5);
    expect(checkin.decisoes.some((d) => d.includes('Aumentar'))).toBe(true);
    expect(ajusteCaloricoDaRevisao(checkin)).toBeGreaterThan(0);
  });

  it('detecta platô com calorias na meta e sugere corte de 120 kcal', () => {
    const checkin = gerar({ pesos: pesosExemplo([94, 94, 93.9, 94, 93.9, 93.9]) });
    const ajuste = ajusteCaloricoDaRevisao(checkin);
    expect(ajuste).toBe(-120);
    expect(checkin.decisoes.some((d) => d.includes('passos') || d.includes('Ajustar déficit'))).toBe(true);
  });

  it('alerta quando a aderência de treino é baixa', () => {
    const checkin = gerar({ sessoes: sessoesExemplo(1) });
    expect(checkin.aderenciaTreino).toBeLessThan(60);
    expect(checkin.alertas.some((a) => a.toLowerCase().includes('aderência'))).toBe(true);
    expect(checkin.decisoes.some((d) => d.includes('Simplificar'))).toBe(true);
  });

  it('alerta quando falta proteína na dieta', () => {
    const checkin = gerar({ registros: registrosExemplo(7, metas.calorias, metas.proteinaG - 40) });
    expect(checkin.alertas.some((a) => a.includes('Proteína média'))).toBe(true);
    expect(checkin.decisoes.some((d) => d.includes('porção proteica'))).toBe(true);
  });

  it('recomenda deload quando o esforço está sempre no máximo', () => {
    const sessoes = sessoesExemplo(4).map((s) => ({ ...s, esforcoPercebido: 10 }));
    const checkin = gerar({ sessoes });
    expect(checkin.decisoes.some((d) => d.toLowerCase().includes('deload'))).toBe(true);
  });

  it('alerta sobre hidratação insuficiente', () => {
    const checkin = gerar({});
    expect(checkin.alertas.length >= 0).toBe(true);
    const comPoucaAgua = gerarSemAgua();
    expect(comPoucaAgua.alertas.some((a) => a.includes('Hidratação'))).toBe(true);
  });

  function gerarSemAgua() {
    return gerarRevisaoSemanal({
      perfil: perfilBase,
      metas,
      plano: plano(),
      sessoes: sessoesExemplo(4),
      registros: registrosExemplo(7, metas.calorias, metas.proteinaG),
      pesos: pesosExemplo([94, 93.8, 93.5, 93.2]),
      medidas: [],
      hidratacao: [{ data: diasAtras(0), ml: 300 }],
      checkins: [],
      revisoes: [],
    });
  }
});

describe('ajuste calórico da revisão', () => {
  it('aplicarAjusteCalorico mantém macros coerentes', () => {
    const metas = calcularMetas(perfilBase);
    const ajustada = aplicarAjusteCalorico(metas, -120);
    expect(ajustada.calorias).toBe(metas.calorias - 120);
    expect(ajustada.proteinaG).toBe(metas.proteinaG);
    const kcalMacros = ajustada.proteinaG * 4 + ajustada.carboG * 4 + ajustada.gorduraG * 9;
    expect(Math.abs(kcalMacros - ajustada.calorias) / ajustada.calorias).toBeLessThan(0.08);
    expect(ajustada.observacoes.some((o) => o.includes('Revisão semanal'))).toBe(true);
  });

  it('não deixa as calorias caírem abaixo de 1.200 kcal', () => {
    const metas = calcularMetas(perfilBase);
    const ajustada = aplicarAjusteCalorico({ ...metas, calorias: 1210 }, -500);
    expect(ajustada.calorias).toBe(1200);
  });
});

describe('revisão mensal', () => {
  const metas = calcularMetas(perfilBase);

  it('recalcula metas, gera metas do próximo mês e avança o mesociclo', () => {
    const revisao = gerarRevisaoMensal({
      perfil: perfilBase,
      metas,
      plano: plano(),
      sessoes: sessoesExemplo(16),
      registros: registrosExemplo(28, metas.calorias, metas.proteinaG),
      pesos: pesosDoMes(94, 91.8),
      medidas: [
        { id: 'm1', data: diasAtras(28), cinturaCm: 104, quadrilCm: 108 },
        { id: 'm2', data: diasAtras(1), cinturaCm: 100, quadrilCm: 106 },
      ],
      hidratacao: [],
      checkins: [],
      revisoes: [],
    });
    expect(revisao.novoMesociclo).toBe(2);
    expect(revisao.deltaPesoKg).toBeLessThan(0);
    expect(revisao.deltaCinturaCm).toBe(-4);
    expect(revisao.narrativa.length).toBeGreaterThan(0);
    expect(revisao.metasProximoMes.length).toBeGreaterThanOrEqual(3);
    expect(revisao.imcFinal).toBeGreaterThan(20);
    expect(revisao.aderenciaTreino).toBeGreaterThan(0);
  });

  it('identifica ganho acima do ideal na hipertrofia', () => {
    const perfilHipertrofia: Perfil = { ...perfilBase, objetivo: 'hipertrofia', pesoMetaKg: 100 };
    const metasH = calcularMetas(perfilHipertrofia);
    const revisao = gerarRevisaoMensal({
      perfil: perfilHipertrofia,
      metas: metasH,
      plano: plano(perfilHipertrofia),
      sessoes: sessoesExemplo(16),
      registros: registrosExemplo(28, metasH.calorias, metasH.proteinaG),
      pesos: pesosDoMes(94, 100.5),
      medidas: [],
      hidratacao: [],
      checkins: [],
      revisoes: [],
    });
    expect(revisao.narrativa.some((n) => n.includes('acima do ideal'))).toBe(true);
    expect(revisao.ajustes.some((a) => a.toLowerCase().includes('superávit'))).toBe(true);
  });

  it('lista recordes pessoais do período', () => {
    const revisao = gerarRevisaoMensal({
      perfil: perfilBase,
      metas,
      plano: plano(),
      sessoes: sessoesExemplo(10),
      registros: registrosExemplo(20, metas.calorias, metas.proteinaG),
      pesos: pesosDoMes(94, 92.5),
      medidas: [],
      hidratacao: [],
      checkins: [],
      revisoes: [],
    });
    expect(revisao.prs.length).toBeGreaterThan(0);
    expect(revisao.prs[0].cargaKg).toBeGreaterThan(0);
  });
});

describe('estatísticas auxiliares', () => {
  it('agrupa pesos por semana com média', () => {
    const semanas = pesosPorSemana(pesosExemplo([90, 89.5, 89, 88.5, 88, 87.5]));
    expect(semanas.length).toBeGreaterThanOrEqual(1);
    for (const semana of semanas) {
      expect(semana.media).toBeGreaterThan(80);
      expect(semana.media).toBeLessThan(95);
    }
  });

  it('calcula sequência de semanas com treinos', () => {
    const sequencia = calcularSequencia(sessoesExemplo(8), perfilBase);
    expect(sequencia.semanasConsecutivas).toBeGreaterThanOrEqual(1);
    expect(sequencia.metaSemanal).toBeGreaterThanOrEqual(2);
  });

  it('identifica recordes pessoais com 1RM estimado', () => {
    const recordes = recordesPessoais(sessoesExemplo(5));
    expect(Object.keys(recordes)).toContain('supino-reto-barra');
    expect(recordes['supino-reto-barra'].umRmEstimado).toBeGreaterThan(60);
  });

  it('projeta data da meta com base na tendência real', () => {
    const previsao = previsaoMeta({
      pesoInicialKg: 94,
      pesoAtualKg: 92,
      pesoMetaKg: 85,
      pesos: pesosExemplo([94, 93.5, 93, 92.5, 92, 91.5, 91, 90.5]),
      kgPorSemanaPlanejado: 0.7,
    });
    expect(previsao).not.toBeNull();
    expect(previsao?.kgRestantes).toBeCloseTo(7, 0);
    expect(previsao?.semanas).toBeGreaterThan(5);
    expect(previsao?.progressoPct).toBeGreaterThan(15);
  });

  it('não projeta meta quando não há meta definida', () => {
    expect(previsaoMeta({ pesoInicialKg: 94, pesoAtualKg: 93, pesoMetaKg: null, pesos: [], kgPorSemanaPlanejado: 0.5 })).toBeNull();
  });

  it('registro de alimento mantém macros coerentes', () => {
    const registro = registrarAlimento({ alimento: ALIMENTOS_POR_ID['aveia'], gramas: 40, refeicao: 'Café da manhã', data: diasAtras(0), origem: 'busca' });
    expect(registro.kcal).toBe(158);
    expect(registro.fibra).toBeCloseTo(3.6, 1);
  });
});
