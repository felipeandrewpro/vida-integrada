/**
 * Vida Integrada — modelos de domínio.
 * Tudo fica no dispositivo do usuário (localStorage + IndexedDB para fotos).
 */

export type Sexo = 'masculino' | 'feminino';

/** Objetivo principal escolhido na anamnese. */
export type Objetivo =
  | 'emagrecimento'
  | 'hipertrofia'
  | 'recomposicao'
  | 'manutencao'
  | 'saude'
  | 'performance';

export type NivelAtividade = 'sedentario' | 'leve' | 'moderado' | 'intenso' | 'atleta';

export type NivelExperiencia = 'iniciante' | 'intermediario' | 'avancado';

export type PerfilEquipamento =
  | 'academia_completa'
  | 'academia_basica'
  | 'casa_halteres'
  | 'casa_bandas'
  | 'peso_corporal';

export type PadraoAlimentar = 'onivoro' | 'pescetariano' | 'vegetariano' | 'vegano';

export type GrupoMuscular =
  | 'peito'
  | 'costas'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'posterior'
  | 'gluteos'
  | 'panturrilha'
  | 'core'
  | 'antebraco'
  | 'trapezio'
  | 'cardio'
  | 'mobilidade';

export type PadraoMovimento =
  | 'empurrar_horizontal'
  | 'empurrar_vertical'
  | 'puxar_horizontal'
  | 'puxar_vertical'
  | 'agachamento'
  | 'dobradica_quadril'
  | 'afundo'
  | 'isolamento_ombro'
  | 'isolamento_braco'
  | 'isolamento_peito'
  | 'isolamento_perna'
  | 'panturrilha'
  | 'core'
  | 'mobilidade'
  | 'cardio';

export type EquipamentoId =
  | 'barra'
  | 'anilha'
  | 'halter'
  | 'maquina'
  | 'cabo'
  | 'smith'
  | 'kettlebell'
  | 'elastico'
  | 'barra_fixa'
  | 'paralelas'
  | 'banco'
  | 'bola_suica'
  | 'ab_wheel'
  | 'colchonete'
  | 'pura_carga_corporal'
  | 'esteira'
  | 'bicicleta'
  | 'escada'
  | 'remo'
  | 'eliptico'
  | 'pular_corda';

export type RestricaoFisica =
  | 'joelho'
  | 'lombar'
  | 'ombro'
  | 'punho_cotovelo'
  | 'quadril'
  | 'tornozelo'
  | 'cardiovascular'
  | 'gestacao'
  | 'nenhuma';

export type RestricaoAlimentar =
  | 'lactose'
  | 'gluten'
  | 'frutos_do_mar'
  | 'amendoim'
  | 'ovos'
  | 'soja'
  | 'castanhas'
  | 'carne_vermelha'
  | 'frango';

export interface Perfil {
  id: string;
  nome: string;
  sexo: Sexo;
  idade: number;
  pesoKg: number;
  alturaCm: number;
  /** Percentual de gordura informado/estimado (opcional). */
  percentualGordura?: number | null;
  cinturaCm?: number | null;
  quadrilCm?: number | null;
  pescocoCm?: number | null;
  nivelAtividade: NivelAtividade;
  experiencia: NivelExperiencia;
  objetivo: Objetivo;
  diasPorSemana: number;
  duracaoTreinoMin: number;
  equipamento: PerfilEquipamento;
  /** Equipamentos extras disponíveis (somados ao perfil). */
  equipamentosExtras: EquipamentoId[];
  restricoes: RestricaoFisica[];
  padraoAlimentar: PadraoAlimentar;
  restricoesAlimentares: RestricaoAlimentar[];
  refeicoesPorDia: number;
  horarioTreino: 'manha' | 'tarde' | 'noite';
  pesoMetaKg?: number | null;
  prazoSemanas?: number | null;
  /** Grupos musculares que quer priorizar (opcional). */
  prioridades: GrupoMuscular[];
  criadoEm: string;
  atualizadoEm: string;
}

/** Divisão de refeições calculada pelo motor nutricional. */
export interface DistribuicaoRefeicao {
  nome: string;
  horario: string;
  percentualCalorico: number;
  calorias: number;
  proteinaG: number;
  carboG: number;
  gorduraG: number;
  foco: string;
}

export interface ProjecaoMeta {
  direcao: 'perder' | 'ganhar' | 'manter';
  deltaKg: number;
  kgPorSemana: number;
  semanasEstimadas: number;
  dataPrevista?: string | null;
  viavel: boolean;
  alerta?: string;
}

export interface MetasNutricionais {
  tmb: number;
  tdee: number;
  fatorAtividade: number;
  caloriasManutencao: number;
  ajusteCaloricoPct: number;
  calorias: number;
  proteinaG: number;
  proteinaPorKg: number;
  gorduraG: number;
  carboG: number;
  fibraG: number;
  aguaMl: number;
  sodioMg: number;
  imc: number;
  classificacaoImc: string;
  percentualGorduraEstimado: number | null;
  massaMagraKg: number;
  pesoIdealKg: [number, number];
  metabolismoEmRepousoKcal?: number;
  observacoes: string[];
  distribuicao: DistribuicaoRefeicao[];
  projecao: ProjecaoMeta;
  atualizadoEm: string;
}

export interface Exercicio {
  id: string;
  nome: string;
  grupoPrimario: GrupoMuscular;
  gruposSecundarios: GrupoMuscular[];
  padrao: PadraoMovimento;
  equipamentos: EquipamentoId[];
  composto: boolean;
  unilateral: boolean;
  nivelMin: NivelExperiencia;
  /** Contraindicações: a restrição listada impede a seleção automática. */
  contraIndicacoes: Exclude<RestricaoFisica, 'nenhuma'>[];
  instrucoes: string[];
  dicas: string[];
  errosComuns: string[];
  respiracao: string;
  variacoes: string[];
  /** Multiplicador de carga relativo para estimar carga inicial (fração do peso corporal total/série). */
  cargaRelativa: number;
  incrementoKg: number;
  tags: string[];
}

export interface PrescricaoExercicio {
  exercicioId: string;
  nome: string;
  grupoPrimario: GrupoMuscular;
  series: number;
  repsMin: number;
  repsMax: number;
  descansoSeg: number;
  /** Repetições em reserva (RIR) — 0 = falha técnica. */
  rir: number;
  temperatura?: string;
  tecnica?: string;
  cargaSugeridaKg?: number;
  observacao?: string;
}

export interface PrescricaoCardio {
  tipo: 'LISS' | 'HIIT' | 'MISS' | 'passos' | 'mobilidade';
  descricao: string;
  duracaoMin: number;
  intensidade: string;
  frequenciaSemanal: number;
  fcAlvo?: string;
}

export interface DiaTreino {
  id: string;
  nome: string;
  foco: GrupoMuscular[];
  exercicios: PrescricaoExercicio[];
  aquecimento: string[];
  alongamentos: string[];
  duracaoEstimadaMin: number;
  volumeTotalSeries: number;
  cardio?: PrescricaoCardio;
  dicas: string[];
}

export interface PlanoSemanal {
  semana: number;
  mesociclo: number;
  titulo: string;
  focoSemanal: string;
  geradoEm: string;
  dias: DiaTreino[];
  cardio: PrescricaoCardio[];
  observacoes: string[];
  /** Ajustes aplicados em relação ao plano anterior. */
  ajustes: string[];
  deload: boolean;
}

export interface RegistroSerie {
  id: string;
  exercicioId: string;
  serie: number;
  pesoKg: number;
  reps: number;
  rir?: number;
  concluida: boolean;
  aquecimento?: boolean;
}

export interface SessaoTreino {
  id: string;
  data: string;
  diaTreinoId: string;
  nomeDia: string;
  foco: GrupoMuscular[];
  duracaoMin: number;
  registros: RegistroSerie[];
  volumeTotalKg: number;
  seriesConcluidas: number;
  esforcoPercebido: number | null;
  humor?: string | null;
  notas: string;
  concluida: boolean;
  semana: number;
  caloriasEstimadas?: number;
}

export interface Alimento {
  id: string;
  nome: string;
  categoria: CategoriaAlimento;
  /** Macros por 100 g (ou 100 ml para bebidas). */
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
  sodio?: number;
  porcaoLabel: string;
  porcaoGramas: number;
  padroes: PadraoAlimentar[];
  restricoes: RestricaoAlimentar[];
  tags: string[];
}

export type CategoriaAlimento =
  | 'proteina_animal'
  | 'proteina_vegetal'
  | 'carboidrato'
  | 'vegetal'
  | 'fruta'
  | 'gordura'
  | 'lacteo'
  | 'bebida'
  | 'suplemento'
  | 'tempero'
  | 'doce';

export interface ItemRefeicao {
  alimentoId: string;
  nome: string;
  gramas: number;
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
  substitutos: string[];
}

export interface RefeicaoPlanejada {
  id: string;
  nome: string;
  horario: string;
  foco: string;
  itens: ItemRefeicao[];
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
  metaKcal: number;
  observacoes: string[];
}

export interface DiaAlimentar {
  dia: string;
  refeicoes: RefeicaoPlanejada[];
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
}

export interface RegistroAlimentar {
  id: string;
  data: string;
  refeicao: string;
  alimentoId: string;
  nome: string;
  gramas: number;
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
  origem: 'plano' | 'busca' | 'manual' | 'receita';
}

export interface Receita {
  id: string;
  nome: string;
  categoria: 'cafe_da_manha' | 'almoco_jantar' | 'lanche' | 'pre_treino' | 'pos_treino' | 'sobremesa';
  tempoMin: number;
  porcoes: number;
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  ingredientes: { nome: string; quantidade: string; alimentoId?: string }[];
  modoPreparo: string[];
  padroes: PadraoAlimentar[];
  restricoes: RestricaoAlimentar[];
  tags: string[];
}

export interface RegistroPeso {
  id: string;
  data: string;
  pesoKg: number;
  percentualGordura?: number | null;
  observacao?: string;
}

export interface MedidasCorporais {
  id: string;
  data: string;
  cinturaCm?: number | null;
  quadrilCm?: number | null;
  peitoCm?: number | null;
  bracoCm?: number | null;
  coxaCm?: number | null;
  panturrilhaCm?: number | null;
  ombroCm?: number | null;
  abdomenCm?: number | null;
}

export interface FotoProgresso {
  id: string;
  data: string;
  angulo: 'frente' | 'lado' | 'costas';
  blobKey: string;
  legenda?: string;
}

export interface RegistroHidratacao {
  data: string;
  ml: number;
}

export interface CheckIn {
  id: string;
  data: string;
  tipo: 'semanal' | 'mensal';
  semana: number;
  aderenciaTreino: number;
  aderenciaNutricao: number;
  pesoMedioKg: number;
  variacaoPesoKg: number;
  kcalMedia: number;
  proteinaMedia: number;
  volumeTotalKg: number;
  treinosFeitos: number;
  treinosPlanejados: number;
  atualizacoes: string[];
  alertas: string[];
  decisoes: string[];
  resumo: string;
  humorGeral?: number | null;
  energia?: number | null;
}

export interface RevisaoMensal {
  id: string;
  mes: string;
  geradoEm: string;
  mesociclo: number;
  pesoInicialKg: number;
  pesoFinalKg: number;
  deltaPesoKg: number;
  deltaCinturaCm: number;
  deltaMassaMagraKg: number;
  imcFinal: number;
  percentualGorduraFinal: number | null;
  volumeTotalKg: number;
  prs: { exercicio: string; cargaKg: number; data: string }[];
  aderenciaTreino: number;
  aderenciaNutricao: number;
  kcalMedia: number;
  metasProximoMes: string[];
  ajustes: string[];
  novoMesociclo: number;
  deload: boolean;
  narrativa: string[];
}

export interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  categoria: 'treino' | 'nutricao' | 'progresso' | 'consistencia' | 'conhecimento';
  xp: number;
  /** Regra avaliada de forma declarativa pelo motor de conquistas. */
  regra: {
    tipo: 'sessoes' | 'streak_semanas' | 'streak_dias' | 'volume' | 'pr' | 'peso_registros' | 'dicas_lidas' | 'medidas' | 'revisoes' | 'agua' | 'refeicoes';
    alvo: number;
  };
}

export interface ConquistaDesbloqueada {
  id: string;
  data: string;
}

export interface Dica {
  id: string;
  titulo: string;
  texto: string;
  categoria:
    | 'emagrecimento'
    | 'hipertrofia'
    | 'nutricao'
    | 'treino'
    | 'recuperacao'
    | 'sono'
    | 'mental'
    | 'saude'
    | 'suplementos'
    | 'cardio'
    | 'iniciante'
    | 'mulheres'
    | 'homens'
    | 'idosos';
  objetivoAfinidade: Objetivo[];
  tags: string[];
  evidencia: 'alta' | 'moderada' | 'pratica';
  passos?: string[];
}

export interface Trilha {
  id: string;
  titulo: string;
  descricao: string;
  duracaoDias: number;
  icone: string;
  objetivos: Objetivo[];
  passos: { titulo: string; texto: string; acao?: string }[];
}

export interface PreferenciasApp {
  tema: 'escuro' | 'claro';
  unidades: 'metrico' | 'imperial';
  notificacoesTreino: boolean;
  notificacoesAgua: boolean;
  notificacoesRefeicao: boolean;
  revisaoSemanalDia: number; // 0-6 (dia da semana da revisão semanal)
  honrarRestricoes: boolean;
}

export interface EstadoApp {
  versao: number;
  perfil: Perfil | null;
  metas: MetasNutricionais | null;
  plano: PlanoSemanal | null;
  historicoPlanos: PlanoSemanal[];
  sessoes: SessaoTreino[];
  registrosAlimentares: RegistroAlimentar[];
  registrosPeso: RegistroPeso[];
  medidas: MedidasCorporais[];
  fotos: FotoProgresso[];
  hidratacao: RegistroHidratacao[];
  checkins: CheckIn[];
  revisoes: RevisaoMensal[];
  conquistas: ConquistaDesbloqueada[];
  dicasFavoritas: string[];
  dicasLidas: string[];
  trilhasConcluidas: string[];
  xp: number;
  preferencias: PreferenciasApp;
  onboardingConcluido: boolean;
  ultimaRevisaoSemanal: string | null;
  ultimaRevisaoMensal: string | null;
  criadoEm: string;
}
