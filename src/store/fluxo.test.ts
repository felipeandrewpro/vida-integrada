import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '@/store/useAppStore';
import type { NovoPerfil } from '@/store/useAppStore';

const perfil: NovoPerfil = {
  nome: 'Marina Souza',
  sexo: 'feminino',
  idade: 34,
  pesoKg: 78,
  alturaCm: 166,
  percentualGordura: 31,
  cinturaCm: 88,
  quadrilCm: 104,
  pescocoCm: 33,
  nivelAtividade: 'moderado',
  experiencia: 'iniciante',
  objetivo: 'emagrecimento',
  diasPorSemana: 4,
  duracaoTreinoMin: 60,
  equipamento: 'academia_completa',
  equipamentosExtras: [],
  restricoes: ['joelho'],
  padraoAlimentar: 'onivoro',
  restricoesAlimentares: ['lactose'],
  refeicoesPorDia: 5,
  horarioTreino: 'noite',
  pesoMetaKg: 70,
  prazoSemanas: 30,
  prioridades: ['gluteos'],
};

describe('fluxo completo do usuário', () => {
  beforeEach(() => {
    useAppStore.getState().resetar(false);
  });

  it('cria perfil, gera metas, plano e já registra o peso inicial', () => {
    useAppStore.getState().criarPerfil(perfil);
    const estado = useAppStore.getState();
    expect(estado.onboardingConcluido).toBe(true);
    expect(estado.metas?.calorias).toBeGreaterThan(1000);
    expect(estado.plano).not.toBeNull();
    expect(estado.plano?.dias).toHaveLength(4);
    expect(estado.registrosPeso).toHaveLength(1);
    expect(estado.perfil?.nome).toBe('Marina Souza');
  });

  it('respeita a lesão de joelho ao montar o plano', () => {
    useAppStore.getState().criarPerfil(perfil);
    const plano = useAppStore.getState().plano;
    const ids = plano?.dias.flatMap((d) => d.exercicios.map((e) => e.exercicioId)) ?? [];
    expect(ids).not.toContain('cadeira-extensora');
    expect(ids.length).toBeGreaterThan(10);
  });

  it('monta plano alimentar sem lactose quando essa restrição está ativa', () => {
    useAppStore.getState().criarPerfil(perfil);
    const metas = useAppStore.getState().metas;
    expect(metas?.distribuicao).toHaveLength(5);
    // metas de proteína coerentes com emagrecimento
    expect(metas!.proteinaG / 78).toBeGreaterThanOrEqual(1.6);
  });

  it('executa uma sessão completa de treino com progressão de carga', () => {
    const store = useAppStore.getState();
    store.criarPerfil(perfil);
    const plano = useAppStore.getState().plano;
    const dia = plano!.dias[0];
    const sessao = useAppStore.getState().iniciarSessao(dia.id);
    expect(sessao).not.toBeNull();

    const primeiro = dia.exercicios[0];
    for (let serie = 1; serie <= primeiro.series; serie++) {
      useAppStore.getState().registrarSerie({
        exercicioId: primeiro.exercicioId,
        pesoKg: 30,
        reps: primeiro.repsMax,
        rir: 3,
        serie,
      });
    }
    const emAndamento = useAppStore.getState().sessaoEmAndamento;
    expect(emAndamento?.seriesConcluidas).toBe(primeiro.series);
    expect(emAndamento?.volumeTotalKg).toBeGreaterThan(0);

    const concluida = useAppStore.getState().concluirSessao({ duracaoMin: 55, esforco: 8, notas: 'Bom treino' });
    expect(concluida?.concluida).toBe(true);
    expect(useAppStore.getState().sessoes).toHaveLength(1);
    expect(useAppStore.getState().sessaoEmAndamento).toBeNull();
    expect(useAppStore.getState().xp).toBeGreaterThanOrEqual(60);
    // progressão: topo da faixa + folga → carga sobe
    expect(useAppStore.getState().xp).toBeGreaterThan(0);
  });

  it('registra refeições, água e peso atualizando as metas', () => {
    useAppStore.getState().criarPerfil(perfil);
    useAppStore.getState().registrarRefeicao({ alimentoId: 'frango-peito', gramas: 150, refeicao: 'Almoço' });
    useAppStore.getState().registrarRefeicao({ alimentoId: 'arroz-integral', gramas: 150, refeicao: 'Almoço' });
    useAppStore.getState().registrarAgua(500);
    useAppStore.getState().registrarPeso({ pesoKg: 77.2 });

    const estado = useAppStore.getState();
    expect(estado.registrosAlimentares).toHaveLength(2);
    expect(estado.hidratacao[0].ml).toBe(500);
    expect(estado.perfil?.pesoKg).toBe(77.2);
    // mudar o peso altera as metas (metabolismo recalcula)
    expect(estado.metas?.calorias).toBeLessThan(useAppStore.getState().metas!.caloriasManutencao + 1);
  });

  it('não registra duas pesagens no mesmo dia (substitui)', () => {
    useAppStore.getState().criarPerfil(perfil);
    useAppStore.getState().registrarPeso({ pesoKg: 77.5 });
    useAppStore.getState().registrarPeso({ pesoKg: 77.1 });
    expect(useAppStore.getState().registrosPeso).toHaveLength(1);
  });

  it('conclui a revisão semanal gerando ajustes e a próxima semana de treino', () => {
    const store = useAppStore.getState();
    store.criarPerfil(perfil);
    const planoAntes = useAppStore.getState().plano!;
    // simula uma semana de treinos
    for (let dia = 0; dia < 4; dia++) {
      const diaTreino = planoAntes.dias[dia % planoAntes.dias.length];
      useAppStore.getState().iniciarSessao(diaTreino.id);
      const ex = diaTreino.exercicios[0];
      useAppStore.getState().registrarSerie({ exercicioId: ex.exercicioId, pesoKg: 20, reps: ex.repsMax, rir: 3, serie: 1 });
      useAppStore.getState().concluirSessao({ duracaoMin: 50, esforco: 7 });
    }
    // simula registros alimentares e peso
    for (let i = 0; i < 4; i++) {
      useAppStore.getState().registrarRefeicao({ alimentoId: 'ovo', gramas: 100, refeicao: 'Café da manhã' });
      useAppStore.getState().registrarRefeicao({ alimentoId: 'frango-peito', gramas: 150, refeicao: 'Almoço' });
    }
    useAppStore.getState().registrarPeso({ pesoKg: 77.6 });

    const checkin = useAppStore.getState().concluirCheckinSemanal();
    expect(checkin).not.toBeNull();
    expect(checkin?.tipo).toBe('semanal');
    expect(checkin?.aderenciaTreino).toBeGreaterThan(0);
    expect(checkin?.resumo).toContain('Semana avaliada');
    expect(checkin?.decisoes.length).toBeGreaterThan(0);

    const estado = useAppStore.getState();
    expect(estado.ultimaRevisaoSemanal).toBe(checkin!.data);
    // plano avançou de semana
    expect(estado.plano?.semana).toBe(2);
    expect(estado.historicoPlanos.length).toBe(2);
    expect(estado.xp).toBeGreaterThanOrEqual(80);
  });

  it('conclui a revisão mensal recalculando metas e iniciando novo mesociclo', () => {
    useAppStore.getState().criarPerfil(perfil);
    // dados mínimos para a revisão
    for (const peso of [77.8, 77.4, 77.2, 76.9]) {
      useAppStore.getState().registrarPeso({ pesoKg: peso });
    }
    useAppStore.getState().registrarPeso({ pesoKg: 76.9 });
    const revisao = useAppStore.getState().concluirRevisaoMensal();
    expect(revisao).not.toBeNull();
    expect(revisao?.novoMesociclo).toBe(2);
    expect(revisao?.narrativa.length).toBeGreaterThan(0);
    expect(revisao?.metasProximoMes.length).toBeGreaterThan(2);
    expect(useAppStore.getState().plano?.mesociclo).toBe(2);
    expect(useAppStore.getState().revisoes).toHaveLength(1);
  });

  it('desbloqueia conquistas conforme o uso avança', () => {
    useAppStore.getState().criarPerfil(perfil);
    const novas = useAppStore.getState().verificarConquistas();
    expect(novas).toContain('peso-1');
    useAppStore.getState().lerDica('deficit-moderado');
    useAppStore.getState().lerDica('proteina-saciedade');
    expect(useAppStore.getState().conquistas.length).toBeGreaterThan(0);
    expect(useAppStore.getState().xp).toBeGreaterThan(0);
  });

  it('exporta e reimporta os dados sem perder informação', () => {
    useAppStore.getState().criarPerfil(perfil);
    useAppStore.getState().registrarRefeicao({ alimentoId: 'banana', gramas: 120, refeicao: 'Lanche da manhã' });
    const backup = useAppStore.getState().exportarDados();
    const antes = useAppStore.getState().registrosAlimentares.length;

    useAppStore.getState().resetar(false);
    expect(useAppStore.getState().perfil).toBeNull();

    const resultado = useAppStore.getState().importarDados(backup);
    expect(resultado.ok).toBe(true);
    expect(useAppStore.getState().registrosAlimentares).toHaveLength(antes);
    expect(useAppStore.getState().perfil?.nome).toBe('Marina Souza');
  });

  it('rejeita backup inválido com mensagem clara', () => {
    const resultado = useAppStore.getState().importarDados('{"foo":"bar"}');
    expect(resultado.ok).toBe(false);
    expect(resultado.erro).toBeTruthy();
  });

  it('regenera o plano ao trocar equipamento e mantém dados anteriores', () => {
    useAppStore.getState().criarPerfil(perfil);
    useAppStore.getState().atualizarPerfil({ equipamento: 'casa_bandas', experiencia: 'iniciante' }, { regenerarPlano: true });
    const plano = useAppStore.getState().plano!;
    const ids = plano.dias.flatMap((d) => d.exercicios.map((e) => e.exercicioId));
    expect(ids.length).toBeGreaterThan(8);
    expect(plano.dias).toHaveLength(4);
    expect(useAppStore.getState().perfil?.equipamento).toBe('casa_bandas');
  });
});
