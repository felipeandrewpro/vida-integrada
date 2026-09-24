import type {
  DiaTreino,
  RestricaoFisica,
  EquipamentoId,
  Exercicio,
  GrupoMuscular,
  PadraoMovimento,
  Perfil,
  PlanoSemanal,
  PrescricaoCardio,
  PrescricaoExercicio,
  RegistroSerie,
  SessaoTreino,
} from '@/types';
import { EXERCICIOS, EXERCICIOS_POR_ID } from '@/lib/exercicios';
import { EQUIPAMENTOS_POR_PERFIL } from '@/lib/equipamentos';
import { cargaInicialSugerida, clamp, volumeAlvoPorGrupo, divisaoSugerida } from '@/lib/calculadoras';

export interface SlotExercicio {
  rotulo: string;
  grupos: GrupoMuscular[];
  padroes: PadraoMovimento[];
  series: number;
  reps: [number, number];
  descansoSeg: number;
  rir: number;
  principal?: boolean;
  isolamento?: boolean;
  bilateral?: boolean;
  grupoVolume?: GrupoMuscular;
}

export interface ModeloDia {
  nome: string;
  foco: GrupoMuscular[];
  slots: SlotExercicio[];
  cardio?: Partial<PrescricaoCardio>;
}

const SLOT = (s: SlotExercicio): SlotExercicio => s;

// ───────────────────────── MODELOS DE DIA ─────────────────────────

const DIA_PUSH: ModeloDia = {
  nome: 'Push — Peito, Ombro e Tríceps',
  foco: ['peito', 'ombros', 'triceps'],
  slots: [
    SLOT({ rotulo: 'Empurrar horizontal (principal)', grupos: ['peito'], padroes: ['empurrar_horizontal'], series: 4, reps: [6, 10], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Empurrar vertical (ombro)', grupos: ['ombros'], padroes: ['empurrar_vertical'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Isolamento de peito', grupos: ['peito'], padroes: ['isolamento_peito', 'empurrar_horizontal'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Elevação lateral', grupos: ['ombros'], padroes: ['isolamento_ombro'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Tríceps', grupos: ['triceps'], padroes: ['isolamento_braco', 'empurrar_vertical'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'triceps' }),
    SLOT({ rotulo: 'Core', grupos: ['core'], padroes: ['core'], series: 3, reps: [10, 15], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

const DIA_PULL: ModeloDia = {
  nome: 'Pull — Costas, Trapézio e Bíceps',
  foco: ['costas', 'trapezio', 'biceps'],
  slots: [
    SLOT({ rotulo: 'Puxar vertical (principal)', grupos: ['costas'], padroes: ['puxar_vertical'], series: 4, reps: [6, 10], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Puxar horizontal', grupos: ['costas'], padroes: ['puxar_horizontal'], series: 4, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Puxar horizontal (volume extra)', grupos: ['costas'], padroes: ['puxar_horizontal', 'puxar_vertical'], series: 3, reps: [10, 15], descansoSeg: 75, rir: 1, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Saúde do ombro / trapézio', grupos: ['ombros', 'trapezio'], padroes: ['isolamento_ombro'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'trapezio' }),
    SLOT({ rotulo: 'Bíceps', grupos: ['biceps'], padroes: ['isolamento_braco'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'biceps' }),
    SLOT({ rotulo: 'Antebraço / pegada', grupos: ['antebraco', 'core'], padroes: ['isolamento_braco', 'core', 'puxar_horizontal'], series: 2, reps: [10, 15], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'antebraco' }),
  ],
};

const DIA_LEGS: ModeloDia = {
  nome: 'Legs — Pernas completas',
  foco: ['quadriceps', 'posterior', 'gluteos', 'panturrilha', 'core'],
  slots: [
    SLOT({ rotulo: 'Agachamento (principal)', grupos: ['quadriceps', 'gluteos'], padroes: ['agachamento'], series: 4, reps: [6, 10], descansoSeg: 150, rir: 2, principal: true, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Dobradiça de quadril', grupos: ['posterior', 'gluteos'], padroes: ['dobradica_quadril'], series: 4, reps: [8, 12], descansoSeg: 120, rir: 2, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Unilateral (por perna)', grupos: ['quadriceps', 'gluteos'], padroes: ['afundo', 'agachamento'], series: 3, reps: [10, 12], descansoSeg: 90, rir: 1, grupoVolume: 'gluteos' }),
    SLOT({ rotulo: 'Isolamento de quadríceps', grupos: ['quadriceps'], padroes: ['isolamento_perna', 'agachamento'], series: 3, reps: [12, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Isolamento de posterior', grupos: ['posterior'], padroes: ['isolamento_perna', 'dobradica_quadril'], series: 3, reps: [12, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Panturrilha', grupos: ['panturrilha'], padroes: ['panturrilha'], series: 4, reps: [12, 20], descansoSeg: 45, rir: 0, isolamento: true, grupoVolume: 'panturrilha' }),
    SLOT({ rotulo: 'Core', grupos: ['core'], padroes: ['core'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

const DIA_UPPER: ModeloDia = {
  nome: 'Upper — Parte superior',
  foco: ['peito', 'costas', 'ombros', 'biceps', 'triceps'],
  slots: [
    SLOT({ rotulo: 'Empurrar horizontal (principal)', grupos: ['peito'], padroes: ['empurrar_horizontal'], series: 4, reps: [6, 10], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Puxar vertical (principal)', grupos: ['costas'], padroes: ['puxar_vertical'], series: 4, reps: [6, 10], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Empurrar vertical', grupos: ['ombros'], padroes: ['empurrar_vertical'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Puxar horizontal', grupos: ['costas'], padroes: ['puxar_horizontal'], series: 3, reps: [10, 12], descansoSeg: 90, rir: 1, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Elevação lateral', grupos: ['ombros'], padroes: ['isolamento_ombro'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Braços (bíceps + tríceps)', grupos: ['biceps', 'triceps'], padroes: ['isolamento_braco'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'biceps' }),
    SLOT({ rotulo: 'Core', grupos: ['core'], padroes: ['core'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

const DIA_LOWER: ModeloDia = {
  nome: 'Lower — Parte inferior',
  foco: ['quadriceps', 'posterior', 'gluteos', 'panturrilha', 'core'],
  slots: [
    SLOT({ rotulo: 'Agachamento (principal)', grupos: ['quadriceps', 'gluteos'], padroes: ['agachamento'], series: 4, reps: [6, 10], descansoSeg: 150, rir: 2, principal: true, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Dobradiça de quadril', grupos: ['posterior', 'gluteos'], padroes: ['dobradica_quadril'], series: 4, reps: [8, 12], descansoSeg: 120, rir: 2, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Unilateral (por perna)', grupos: ['gluteos', 'quadriceps'], padroes: ['afundo', 'agachamento'], series: 3, reps: [10, 12], descansoSeg: 90, rir: 1, grupoVolume: 'gluteos' }),
    SLOT({ rotulo: 'Isolamento de posterior', grupos: ['posterior'], padroes: ['isolamento_perna', 'dobradica_quadril'], series: 3, reps: [12, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Panturrilha', grupos: ['panturrilha'], padroes: ['panturrilha'], series: 4, reps: [12, 20], descansoSeg: 45, rir: 0, isolamento: true, grupoVolume: 'panturrilha' }),
    SLOT({ rotulo: 'Core', grupos: ['core'], padroes: ['core'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

const DIA_FULL_A: ModeloDia = {
  nome: 'Full Body A — Corpo inteiro',
  foco: ['quadriceps', 'peito', 'costas', 'gluteos', 'core'],
  slots: [
    SLOT({ rotulo: 'Agachamento (principal)', grupos: ['quadriceps', 'gluteos'], padroes: ['agachamento'], series: 3, reps: [6, 10], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Empurrar horizontal', grupos: ['peito'], padroes: ['empurrar_horizontal'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Puxar vertical ou horizontal', grupos: ['costas'], padroes: ['puxar_vertical', 'puxar_horizontal'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Dobradiça de quadril', grupos: ['posterior', 'gluteos'], padroes: ['dobradica_quadril'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Ombros', grupos: ['ombros'], padroes: ['empurrar_vertical', 'isolamento_ombro'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Braços', grupos: ['biceps', 'triceps'], padroes: ['isolamento_braco'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'biceps' }),
    SLOT({ rotulo: 'Core', grupos: ['core'], padroes: ['core'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

const DIA_FULL_B: ModeloDia = {
  nome: 'Full Body B — Corpo inteiro',
  foco: ['posterior', 'costas', 'ombros', 'quadriceps', 'core'],
  slots: [
    SLOT({ rotulo: 'Dobradiça de quadril (principal)', grupos: ['posterior', 'gluteos'], padroes: ['dobradica_quadril'], series: 4, reps: [6, 10], descansoSeg: 150, rir: 2, principal: true, grupoVolume: 'posterior' }),
    SLOT({ rotulo: 'Puxar horizontal', grupos: ['costas'], padroes: ['puxar_horizontal'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Empurrar vertical', grupos: ['ombros', 'peito'], padroes: ['empurrar_vertical'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Unilateral de perna', grupos: ['quadriceps', 'gluteos'], padroes: ['afundo', 'agachamento'], series: 3, reps: [10, 12], descansoSeg: 90, rir: 1, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Peito / isolamento', grupos: ['peito'], padroes: ['isolamento_peito', 'empurrar_horizontal'], series: 3, reps: [10, 15], descansoSeg: 60, rir: 1, isolamento: true, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Panturrilha + core', grupos: ['panturrilha', 'core'], padroes: ['panturrilha', 'core'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'panturrilha' }),
  ],
};

const DIA_FULL_C: ModeloDia = {
  nome: 'Full Body C — Corpo inteiro',
  foco: ['gluteos', 'costas', 'peito', 'core'],
  slots: [
    SLOT({ rotulo: 'Agachamento ou unilateral (principal)', grupos: ['quadriceps', 'gluteos'], padroes: ['agachamento', 'afundo'], series: 3, reps: [8, 12], descansoSeg: 120, rir: 2, principal: true, grupoVolume: 'quadriceps' }),
    SLOT({ rotulo: 'Puxar vertical', grupos: ['costas'], padroes: ['puxar_vertical'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'costas' }),
    SLOT({ rotulo: 'Empurrar horizontal', grupos: ['peito', 'triceps'], padroes: ['empurrar_horizontal'], series: 3, reps: [8, 12], descansoSeg: 90, rir: 2, grupoVolume: 'peito' }),
    SLOT({ rotulo: 'Glúteo / posterior', grupos: ['gluteos', 'posterior'], padroes: ['dobradica_quadril'], series: 3, reps: [10, 15], descansoSeg: 75, rir: 1, grupoVolume: 'gluteos' }),
    SLOT({ rotulo: 'Ombros / trapézio', grupos: ['ombros', 'trapezio'], padroes: ['isolamento_ombro'], series: 3, reps: [12, 20], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'ombros' }),
    SLOT({ rotulo: 'Core + braços', grupos: ['core', 'biceps', 'triceps'], padroes: ['core', 'isolamento_braco'], series: 3, reps: [12, 15], descansoSeg: 45, rir: 1, isolamento: true, grupoVolume: 'core' }),
  ],
};

export function dividirTreino(dias: number, perfil: Perfil): ModeloDia[] {
  if (dias <= 2) return [DIA_FULL_A, DIA_FULL_B];
  if (dias === 3) {
    if (perfil.experiencia === 'iniciante' || perfil.objetivo === 'emagrecimento' || perfil.objetivo === 'saude') {
      return [DIA_FULL_A, DIA_FULL_B, DIA_FULL_C];
    }
    return [DIA_PUSH, DIA_PULL, DIA_LEGS];
  }
  if (dias === 4) {
    if (perfil.experiencia === 'iniciante') return [DIA_UPPER, DIA_LOWER, DIA_FULL_B, DIA_FULL_C];
    return [DIA_UPPER, DIA_LOWER, DIA_PUSH, DIA_PULL];
  }
  if (dias === 5) return [DIA_PUSH, DIA_PULL, DIA_LEGS, DIA_UPPER, DIA_LOWER];
  return [DIA_PUSH, DIA_PULL, DIA_LEGS, DIA_PUSH, DIA_PULL, DIA_LEGS];
}

// ───────────────────────── SELEÇÃO DE EXERCÍCIOS ─────────────────────────

export function equipamentosDisponiveis(perfil: Perfil): EquipamentoId[] {
  const base = EQUIPAMENTOS_POR_PERFIL[perfil.equipamento] ?? [];
  const extras = perfil.equipamentosExtras ?? [];
  return Array.from(new Set([...base, ...extras]));
}

const ORDEM_EXPERIENCIA: Record<Perfil['experiencia'], number> = { iniciante: 0, intermediario: 1, avancado: 2 };

export function exerciciosCompativeis(perfil: Perfil): Exercicio[] {
  const disponiveis = equipamentosDisponiveis(perfil);
  const restricoes = (perfil.restricoes ?? []).filter((r): r is Exclude<RestricaoFisica, 'nenhuma'> => r !== 'nenhuma');
  return EXERCICIOS.filter((ex) => {
    const temEquipamento = ex.equipamentos.some((eq) => disponiveis.includes(eq));
    if (!temEquipamento) return false;
    if (ORDEM_EXPERIENCIA[ex.nivelMin] > ORDEM_EXPERIENCIA[perfil.experiencia]) return false;
    if (restricoes.length && ex.contraIndicacoes.some((c) => restricoes.includes(c))) return false;
    return true;
  });
}

function pontuar(ex: Exercicio, slot: SlotExercicio, perfil: Perfil, jaUsados: Set<string>, semana: number): number {
  let pontos = 0;
  if (slot.grupos.includes(ex.grupoPrimario)) pontos += 40;
  if (ex.gruposSecundarios.some((g) => slot.grupos.includes(g))) pontos += 12;
  if (slot.padroes.includes(ex.padrao)) pontos += 30;
  if (slot.principal) {
    if (ex.composto) pontos += 25;
    if (ex.equipamentos.some((e) => ['barra', 'anilha', 'halter'].includes(e))) pontos += 10;
  }
  if (slot.isolamento) {
    if (!ex.composto) pontos += 18;
  } else if (ex.composto) {
    pontos += 10;
  }
  if (ex.unilateral && slot.grupos.includes('gluteos')) pontos += 4;
  if (jaUsados.has(ex.id)) pontos -= 45;
  if (perfil.prioridades?.includes(ex.grupoPrimario)) pontos += 15;
  // Rotação entre semanas: variantes diferentes ganham leve preferência em semanas pares.
  if (semana > 1 && !slot.principal) {
    const hash = [...ex.id].reduce((acc, c) => acc + c.charCodeAt(0), 0);
    if ((hash + semana) % 3 === 0) pontos += 6;
  }
  if (perfil.objetivo === 'emagrecimento' && ex.composto) pontos += 5;
  if (perfil.objetivo === 'saude' && ex.contraIndicacoes.length === 0) pontos += 3;
  return pontos;
}

export function selecionarExercicio(
  slot: SlotExercicio,
  perfil: Perfil,
  jaUsados: Set<string>,
  semana: number,
  bloqueados: Set<string> = new Set(),
): Exercicio | null {
  const compativeis = exerciciosCompativeis(perfil).filter((e) => !bloqueados.has(e.id));
  if (!compativeis.length) return null;
  const ranqueados = compativeis
    .map((ex) => ({ ex, pontos: pontuar(ex, slot, perfil, jaUsados, semana) }))
    .sort((a, b) => b.pontos - a.pontos);
  const melhor = ranqueados[0];
  if (!melhor || melhor.pontos < 20) {
    // Não há exercício realmente adequado: relaxa o filtro de padrão.
    const fallback = compativeis
      .filter((ex) => slot.grupos.includes(ex.grupoPrimario))
      .sort((a, b) => (a.composto === b.composto ? 0 : a.composto ? -1 : 1))[0];
    return fallback ?? melhor?.ex ?? null;
  }
  return melhor.ex;
}

/** Alternativas de substituição para um exercício (usadas no "trocar exercício"). */
export function alternativasPara(exercicioId: string, perfil: Perfil, limite = 6): Exercicio[] {
  const original = EXERCICIOS_POR_ID[exercicioId];
  if (!original) return [];
  const compativeis = exerciciosCompativeis(perfil).filter((e) => e.id !== exercicioId);
  return compativeis
    .map((ex) => {
      let pontos = 0;
      if (ex.grupoPrimario === original.grupoPrimario) pontos += 40;
      if (ex.padrao === original.padrao) pontos += 20;
      if (ex.composto === original.composto) pontos += 12;
      if (ex.unilateral === original.unilateral) pontos += 4;
      if (Math.abs(ex.cargaRelativa - original.cargaRelativa) < 0.15) pontos += 8;
      return { ex, pontos };
    })
    .filter((r) => r.pontos >= 40)
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, limite)
    .map((r) => r.ex);
}

// ───────────────────────── PERIODIZAÇÃO ─────────────────────────

/** Ondulação de intensidade dentro do mesociclo (3 semanas progressivas + deload). */
export function ondulacaoSemana(semanaNoMesociclo: number): { fatorCarga: number; fatorSeries: number; rirAjuste: number; rotulo: string; deload: boolean } {
  const ciclo = ((semanaNoMesociclo - 1) % 4) + 1;
  switch (ciclo) {
    case 1:
      return { fatorCarga: 0.92, fatorSeries: 1, rirAjuste: 1, rotulo: 'Semana de base — aprenda a técnica e acumule volume com folga.', deload: false };
    case 2:
      return { fatorCarga: 1, fatorSeries: 1, rirAjuste: 0, rotulo: 'Semana de acúmulo — progresso de carga nos principais.', deload: false };
    case 3:
      return { fatorCarga: 1.07, fatorSeries: 1.15, rirAjuste: -1, rotulo: 'Semana de intensificação — mais volume e mais perto da falha.', deload: false };
    default:
      return { fatorCarga: 0.85, fatorSeries: 0.55, rirAjuste: 2, rotulo: 'Semana de deload — reduza 40% do volume e recupere. Você vai voltar mais forte.', deload: true };
  }
}

/** Cardio prescrito conforme objetivo, nível e dias disponíveis. */
export function prescreverCardio(perfil: Perfil): PrescricaoCardio[] {
  const zona2 = 'Zona 2 (60-70% da FC de reserva) — ritmo de conversa';
  const cardio: PrescricaoCardio[] = [];
  switch (perfil.objetivo) {
    case 'emagrecimento':
      cardio.push({
        tipo: 'LISS',
        descricao: 'Caminhada inclinada, bike ou elíptico em ritmo de conversa',
        duracaoMin: perfil.experiencia === 'iniciante' ? 30 : 40,
        intensidade: zona2,
        frequenciaSemanal: perfil.diasPorSemana >= 5 ? 4 : 3,
        fcAlvo: '110-135 bpm (ajuste pela sua faixa)',
      });
      cardio.push({
        tipo: 'HIIT',
        descricao: '8-10 tiros de 30s forte / 60-90s leve no elíptico, bike ou esteira',
        duracaoMin: 15,
        intensidade: 'Zona 4-5 (percepção 8/10)',
        frequenciaSemanal: perfil.experiencia === 'iniciante' ? 1 : 2,
        fcAlvo: '85-92% da FC máxima',
      });
      cardio.push({
        tipo: 'passos',
        descricao: 'Meta diária de passos — a forma mais fácil de aumentar o gasto sem fadiga',
        duracaoMin: 0,
        intensidade: 'Leve',
        frequenciaSemanal: 7,
      });
      break;
    case 'hipertrofia':
      cardio.push({
        tipo: 'LISS',
        descricao: 'Caminhada ou bike leve, de preferência em dia sem treino de perna ou após a musculação',
        duracaoMin: 25,
        intensidade: zona2,
        frequenciaSemanal: 2,
      });
      cardio.push({
        tipo: 'passos',
        descricao: 'Meta diária de passos para manter o gasto energético e a saúde cardiovascular',
        duracaoMin: 0,
        intensidade: 'Leve',
        frequenciaSemanal: 7,
      });
      break;
    case 'recomposicao':
      cardio.push({
        tipo: 'LISS',
        descricao: 'Cardio leve em dias off para aumentar o gasto sem atrapalhar a recuperação',
        duracaoMin: 30,
        intensidade: zona2,
        frequenciaSemanal: 3,
      });
      cardio.push({
        tipo: 'HIIT',
        descricao: '6-8 tiros de 30s em bike, com foco em gasto energético sem fadiga de pernas',
        duracaoMin: 12,
        intensidade: 'Zona 4',
        frequenciaSemanal: 1,
      });
      break;
    case 'performance':
      cardio.push({
        tipo: 'HIIT',
        descricao: 'Tiros de 40s forte / 80s leve — potência aeróbia',
        duracaoMin: 20,
        intensidade: 'Zona 4-5',
        frequenciaSemanal: 2,
      });
      cardio.push({
        tipo: 'MISS',
        descricao: 'Corrida ou bike em ritmo moderado contínuo',
        duracaoMin: 30,
        intensidade: 'Zona 3',
        frequenciaSemanal: 2,
      });
      break;
    default:
      cardio.push({
        tipo: 'MISS',
        descricao: 'Cardio moderado contínuo (OMS recomenda 150 min/semana)',
        duracaoMin: 35,
        intensidade: 'Zona 3 — fala frases curtas com esforço',
        frequenciaSemanal: 4,
      });
      cardio.push({
        tipo: 'mobilidade',
        descricao: 'Rotina de mobilidade e alongamento guiada no app',
        duracaoMin: 10,
        intensidade: 'Leve',
        frequenciaSemanal: 3,
      });
  }
  return cardio;
}

function aquecimentoPara(dia: ModeloDia, deload: boolean): string[] {
  const base = [
    '5 min de cardio leve (bike, esteira ou corda) para elevar a temperatura',
    'Mobilidade específica: 10 repetições de gato-camelo + 30s de mobilidade de quadril por lado',
  ];
  if (dia.foco.includes('ombros') || dia.foco.includes('peito')) base.push('2x15 de rotação externa com elástico e 1x15 de face pull leve');
  if (dia.foco.includes('quadriceps') || dia.foco.includes('posterior')) base.push('2x10 de agachamento sem peso + 1x10 de glute bridge');
  base.push(deload ? '1 série leve do primeiro exercício (50% da carga)' : '2 séries de aproximação no primeiro exercício (50% e 75% da carga de trabalho)');
  return base;
}

function alongamentosPara(dia: ModeloDia): string[] {
  const mapa: Partial<Record<GrupoMuscular, string>> = {
    peito: 'Alongamento de peitoral na parede — 30s por lado',
    costas: 'Alongamento de dorsal pendurado na barra — 20s',
    ombros: 'Alongamento de deltoide posterior cruzando o braço — 30s por lado',
    quadriceps: 'Alongamento de quadríceps em pé — 30s por lado',
    posterior: 'Alongamento de posterior sentado — 30s por lado',
    gluteos: 'Alongamento de glúteo (figura 4) — 30s por lado',
    panturrilha: 'Alongamento de panturrilha na parede — 30s por lado',
    core: 'Postura do esfinge — 30s',
  };
  return dia.foco.filter((g) => mapa[g]).map((g) => mapa[g] as string);
}

// ───────────────────────── GERAÇÃO DO PLANO ─────────────────────────

export interface OpcoesPlano {
  semana: number;
  mesociclo: number;
  semanaNoMesociclo: number;
  ajustes?: string[];
  sessoes?: SessaoTreino[];
  focoExtra?: string;
}

export function gerarPlanoSemanal(perfil: Perfil, opcoes: OpcoesPlano): PlanoSemanal {
  const { semana, mesociclo, semanaNoMesociclo } = opcoes;
  const onda = ondulacaoSemana(semanaNoMesociclo);
  const modelos = dividirTreino(clamp(perfil.diasPorSemana, 2, 6), perfil);
  const escalaDuracao = clamp(perfil.duracaoTreinoMin / 70, 0.72, 1.2);
  const compativeis = exerciciosCompativeis(perfil);

  const dias: DiaTreino[] = [];
  const usadosNoPlano = new Set<string>();
  const volumePorGrupo: Partial<Record<GrupoMuscular, number>> = {};
  const ajustes = [...(opcoes.ajustes ?? [])];

  for (const modelo of modelos) {
    const usadosNoDia = new Set<string>();
    const exercicios: PrescricaoExercicio[] = [];
    let volume = 0;
    let bloqueados = new Set<string>();

    for (const slot of modelo.slots) {
      let exercicio = selecionarExercicio(slot, perfil, new Set([...usadosNoDia, ...usadosNoPlano]), semana, bloqueados);
      if (!exercicio) {
        exercicio = selecionarExercicio(slot, perfil, usadosNoDia, semana);
      }
      if (!exercicio) continue;
      let series = Math.max(2, Math.round(slot.series * escalaDuracao * onda.fatorSeries));
      const grupoVolume = slot.grupoVolume ?? exercicio.grupoPrimario;
      const alvoVolume = volumeAlvoPorGrupo({ experiencia: perfil.experiencia, objetivo: perfil.objetivo, grupo: grupoVolume });
      const jaAlocado = volumePorGrupo[grupoVolume] ?? 0;
      const restante = alvoVolume.max - jaAlocado;
      if (restante <= 0) {
        // Grupo já bem trabalhado na semana: mantém como apoio com menos séries.
        series = Math.max(2, Math.round(series * 0.6));
      } else if (jaAlocado + series > alvoVolume.ideal * 1.25) {
        series = Math.max(2, Math.min(series, Math.round(alvoVolume.ideal * 1.25 - jaAlocado)));
      }
      volumePorGrupo[grupoVolume] = jaAlocado + series;

      const repsMin = Math.max(4, Math.round(slot.reps[0] - (onda.fatorCarga > 1 ? 1 : 0)));
      const repsMax = Math.round(slot.reps[1] + (onda.fatorCarga < 1 ? 1 : 0));
      const rir = clamp(slot.rir + onda.rirAjuste, 0, 4);
      const cargaBase = cargaInicialSugerida({
        pesoCorporalKg: perfil.pesoKg,
        cargaRelativa: exercicio.cargaRelativa,
        experiencia: perfil.experiencia,
        incrementoKg: exercicio.incrementoKg,
        sexo: perfil.sexo,
        compostos: exercicio.composto,
      });
      const carga = exercicio.cargaRelativa > 0 ? Math.round(cargaBase * onda.fatorCarga / Math.max(0.5, exercicio.incrementoKg)) * Math.max(0.5, exercicio.incrementoKg) : undefined;

      exercicios.push({
        exercicioId: exercicio.id,
        nome: exercicio.nome,
        grupoPrimario: exercicio.grupoPrimario,
        series,
        repsMin,
        repsMax,
        descansoSeg: onda.deload ? Math.round(slot.descansoSeg * 0.8) : slot.descansoSeg,
        rir,
        temperatura: slot.isolamento ? 'Contração forte no pico, descida controlada em 2-3s' : undefined,
        tecnica: slot.principal ? 'Dupla progressão: suba repetições dentro da faixa antes de aumentar a carga' : undefined,
        cargaSugeridaKg: carga,
        observacao: exercicio.unilateral && slot.grupos.length ? 'Repetições por perna' : undefined,
      });
      usadosNoDia.add(exercicio.id);
      usadosNoPlano.add(exercicio.id);
      volume += series;
    }

    const gruposNaoCobertos = modelo.foco.filter((g) => !exercicios.some((e) => e.grupoPrimario === g || EXERCICIOS_POR_ID[e.exercicioId]?.gruposSecundarios.includes(g)));
    if (gruposNaoCobertos.length && compativeis.length) {
      ajustes.push(`Sem equipamento compatível para ${gruposNaoCobertos.join(', ')} no dia ${modelo.nome} — considere adicionar equipamentos em Ajustes.`);
    }

    const duracaoExercicios = exercicios.reduce((acc, e) => acc + e.series * (40 + e.descansoSeg), 0) / 60;
    const duracaoEstimada = Math.round(duracaoExercicios + 10);

    dias.push({
      id: `dia-${modelo.nome.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-s${semana}`,
      nome: modelo.nome,
      foco: modelo.foco,
      exercicios,
      aquecimento: aquecimentoPara(modelo, onda.deload),
      alongamentos: alongamentosPara(modelo),
      duracaoEstimadaMin: duracaoEstimada,
      volumeTotalSeries: volume,
      dicas: dicasDoDia(modelo, perfil, onda.deload),
    });
  }

  const cardio = prescreverCardio(perfil);
  const observacoes = [
    onda.rotulo,
    perfil.objetivo === 'emagrecimento'
      ? 'Priorize cargas progressivas: manter força é o que garante que o peso perdido seja gordura.'
      : perfil.objetivo === 'hipertrofia'
        ? 'O estímulo de crescimento vem da progressão: registre as séries para o app ajustar a carga.'
        : 'Consistência vale mais que perfeição: 3 treinos por semana durante 12 semanas mudam o corpo.',
    `Divisão sugerida: ${divisaoSugerida(perfil.diasPorSemana, perfil.objetivo, perfil.experiencia)}.`,
    'Registre cada série no app: a revisão semanal usa esses dados para ajustar carga, volume e calorias.',
  ];

  return {
    semana,
    mesociclo,
    titulo: `Semana ${semana} — Mesociclo ${mesociclo}`,
    focoSemanal: opcoes.focoExtra ?? onda.rotulo,
    geradoEm: new Date().toISOString(),
    dias,
    cardio,
    observacoes,
    ajustes,
    deload: onda.deload,
  };
}

function dicasDoDia(modelo: ModeloDia, perfil: Perfil, deload: boolean): string[] {
  const dicas: string[] = [];
  if (deload) dicas.push('Semana leve: reduza a carga em 10-15% e não vá até a falha.');
  if (modelo.foco.includes('peito')) dicas.push('Escápulas retraídas em todos os empurros: protege o ombro e melhora a ativação.');
  if (modelo.foco.includes('costas')) dicas.push('Puxe pensando em "segurar uma caneta entre as escápulas" no fim do movimento.');
  if (modelo.foco.includes('quadriceps') || modelo.foco.includes('gluteos')) dicas.push('Grave a série principal de lado: vídeo é o melhor treinador disponível.');
  if (perfil.experiencia === 'iniciante') dicas.push('Foque em técnica e amplitude: carga vem depois, e vem rápido.');
  if (perfil.idade >= 50) dicas.push('Aquecimento mais longo e progressão mais gradual protegem as articulações em qualquer idade.');
  dicas.push('Anote o RIR percebido: a revisão semanal usa isso para ajustar a intensidade.');
  return dicas;
}

// ───────────────────────── AJUSTE POR HISTÓRICO ─────────────────────────

/** Última carga registrada para um exercício (top set da sessão mais recente). */
export function ultimaCarga(exercicioId: string, sessoes: SessaoTreino[]): { pesoKg: number; reps: number; rir?: number } | null {
  const ordenadas = [...sessoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  for (const sessao of ordenadas) {
    const registros = sessao.registros
      .filter((r: RegistroSerie) => r.exercicioId === exercicioId && r.concluida && !r.aquecimento)
      .sort((a: RegistroSerie, b: RegistroSerie) => b.pesoKg - a.pesoKg);
    if (registros.length) return { pesoKg: registros[0].pesoKg, reps: registros[0].reps, rir: registros[0].rir };
  }
  return null;
}

/**
 * Progressão: aplica dupla progressão sobre o plano usando o que foi registrado.
 * Retorna o plano com cargas sugeridas atualizadas + lista de ajustes legíveis.
 */
export function aplicarProgressao(plano: PlanoSemanal, perfil: Perfil, sessoes: SessaoTreino[]): PlanoSemanal {
  const ajustes: string[] = [];
  const dias = plano.dias.map((dia) => ({
    ...dia,
    exercicios: dia.exercicios.map((presc) => {
      const historico = ultimaCarga(presc.exercicioId, sessoes);
      if (!historico) return presc;
      const incremento = EXERCICIOS_POR_ID[presc.exercicioId]?.incrementoKg ?? 2.5;
      const bateuTopo = historico.reps >= presc.repsMax;
      const folgaOk = (historico.rir ?? 2) >= presc.rir;
      const abaixoDoMinimo = historico.reps < presc.repsMin;
      let novaCarga = historico.pesoKg;
      if (bateuTopo && folgaOk) {
        novaCarga = historico.pesoKg + incremento;
        ajustes.push(`${presc.nome}: +${incremento} kg (você completou ${historico.reps} reps com folga — hora de subir).`);
      } else if (abaixoDoMinimo) {
        novaCarga = Math.max(0, Math.round((historico.pesoKg * 0.93) / Math.max(0.5, incremento)) * Math.max(0.5, incremento));
        ajustes.push(`${presc.nome}: carga reduzida 7% para você conseguir ficar dentro da faixa de repetições.`);
      }
      return { ...presc, cargaSugeridaKg: novaCarga };
    }),
  }));

  return {
    ...plano,
    dias,
    ajustes: [...(plano.ajustes ?? []), ...ajustes],
  };
}

/** Volume semanal por grupo muscular — usado nos relatórios. */
export function volumeSemanalPorGrupo(plano: PlanoSemanal): Partial<Record<GrupoMuscular, number>> {
  const volume: Partial<Record<GrupoMuscular, number>> = {};
  for (const dia of plano.dias) {
    for (const ex of dia.exercicios) {
      const original = EXERCICIOS_POR_ID[ex.exercicioId];
      const grupos = new Set<GrupoMuscular>([ex.grupoPrimario, ...(original?.gruposSecundarios ?? [])]);
      volume[ex.grupoPrimario] = (volume[ex.grupoPrimario] ?? 0) + ex.series;
      for (const g of grupos) {
        if (g === ex.grupoPrimario) continue;
        volume[g] = (volume[g] ?? 0) + ex.series * 0.5;
      }
    }
  }
  return volume;
}

/** Estimativa de duração de uma sessão a partir do plano. */
export function estimarDuracaoSessao(dia: DiaTreino): number {
  const segundos = dia.exercicios.reduce((acc, e) => acc + e.series * (40 + e.descansoSeg), 0);
  return Math.round(segundos / 60 + 10);
}
