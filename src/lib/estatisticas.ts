import type {
  CheckIn,
  GrupoMuscular,
  MedidasCorporais,
  Perfil,
  RegistroAlimentar,
  RegistroPeso,
  SessaoTreino,
} from '@/types';
import { calcularUmRm, clamp } from '@/lib/calculadoras';
import { EXERCICIOS_POR_ID } from '@/lib/exercicios';

export const hoje = (): string => new Date().toISOString().slice(0, 10);

export function diasEntre(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export function inicioDaSemana(data: Date = new Date()): Date {
  const d = new Date(data);
  const dia = (d.getDay() + 6) % 7; // segunda = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - dia);
  return d;
}

export function chaveSemana(data: Date | string = new Date()): string {
  const d = typeof data === 'string' ? new Date(data) : data;
  return inicioDaSemana(d).toISOString().slice(0, 10);
}

export function formatarDataBR(data: string | Date): string {
  const d = typeof data === 'string' ? new Date(data) : data;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatarDataCurta(data: string | Date): string {
  const d = typeof data === 'string' ? new Date(data) : data;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function nomeDiaSemana(data: string | Date): string {
  const d = typeof data === 'string' ? new Date(data) : data;
  return d.toLocaleDateString('pt-BR', { weekday: 'long' });
}

export interface PesoSemanal {
  semana: string;
  media: number;
  minimo: number;
  maximo: number;
  registros: number;
}

/** Médias semanais de peso (sempre olhe a média, nunca o dia isolado). */
export function pesosPorSemana(registros: RegistroPeso[]): PesoSemanal[] {
  const mapa = new Map<string, number[]>();
  for (const r of registros) {
    const chave = chaveSemana(r.data);
    mapa.set(chave, [...(mapa.get(chave) ?? []), r.pesoKg]);
  }
  return [...mapa.entries()]
    .map(([semana, valores]) => ({
      semana,
      media: Math.round((valores.reduce((a, b) => a + b, 0) / valores.length) * 10) / 10,
      minimo: Math.min(...valores),
      maximo: Math.max(...valores),
      registros: valores.length,
    }))
    .sort((a, b) => a.semana.localeCompare(b.semana));
}

/** Média móvel de 7 dias para suavizar a oscilação diária. */
export function mediaMovelPeso(registros: RegistroPeso[], janela = 7): { data: string; media: number }[] {
  const ordenados = [...registros].sort((a, b) => a.data.localeCompare(b.data));
  return ordenados.map((r, i) => {
    const inicio = Math.max(0, i - janela + 1);
    const fatia = ordenados.slice(inicio, i + 1);
    return { data: r.data, media: Math.round((fatia.reduce((a, b) => a + b.pesoKg, 0) / fatia.length) * 10) / 10 };
  });
}

export function pesoMedioPeriodo(registros: RegistroPeso[], de: string, ate: string): number | null {
  const fatia = registros.filter((r) => r.data >= de && r.data <= ate);
  if (!fatia.length) return null;
  return Math.round((fatia.reduce((a, b) => a + b.pesoKg, 0) / fatia.length) * 10) / 10;
}

export interface RecordePessoal {
  exercicioId: string;
  nome: string;
  cargaKg: number;
  reps: number;
  umRmEstimado: number;
  data: string;
}

/** Recordes pessoais por exercício (melhor carga e melhor 1RM estimado). */
export function recordesPessoais(sessoes: SessaoTreino[]): Record<string, RecordePessoal> {
  const recordes: Record<string, RecordePessoal> = {};
  for (const sessao of sessõesValidas(sessoes)) {
    for (const registro of sessao.registros) {
      if (!registro.concluida || registro.aquecimento || registro.pesoKg <= 0) continue;
      const umRm = calcularUmRm(registro.pesoKg, registro.reps);
      const atual = recordes[registro.exercicioId];
      if (!atual || umRm > atual.umRmEstimado) {
        recordes[registro.exercicioId] = {
          exercicioId: registro.exercicioId,
          nome: EXERCICIOS_POR_ID[registro.exercicioId]?.nome ?? registro.exercicioId,
          cargaKg: registro.pesoKg,
          reps: registro.reps,
          umRmEstimado: umRm,
          data: sessao.data,
        };
      }
    }
  }
  return recordes;
}

function sessõesValidas(sessoes: SessaoTreino[]): SessaoTreino[] {
  return sessoes.filter((s) => s.concluida);
}

/** PRs batidos dentro de um intervalo (novos recordes naquele período). */
export function prsNoPeriodo(sessoes: SessaoTreino[], de: string, ate: string): RecordePessoal[] {
  const anteriores = sessoes.filter((s) => s.data < de);
  const doPeriodo = sessoes.filter((s) => s.data >= de && s.data <= ate);
  const base = recordesPessoais(anteriores);
  const atuais = recordesPessoais([...anteriores, ...doPeriodo]);
  return Object.values(atuais).filter((r) => {
    const antes = base[r.exercicioId];
    return r.data >= de && r.data <= ate && (!antes || r.umRmEstimado > antes.umRmEstimado);
  });
}

/** Volume total em kg de um conjunto de sessões. */
export function volumeTotal(sessoes: SessaoTreino[]): number {
  return Math.round(sessoes.reduce((acc, s) => acc + (s.volumeTotalKg || 0), 0));
}

/** Volume por grupo muscular (séries × grupos, com peso 0,5 para secundários). */
export function volumePorGrupo(sessoes: SessaoTreino[]): Partial<Record<GrupoMuscular, number>> {
  const volume: Partial<Record<GrupoMuscular, number>> = {};
  for (const sessao of sessõesValidas(sessoes)) {
    for (const r of sessao.registros) {
      if (!r.concluida) continue;
      const ex = EXERCICIOS_POR_ID[r.exercicioId];
      if (!ex) continue;
      volume[ex.grupoPrimario] = (volume[ex.grupoPrimario] ?? 0) + 1;
      for (const g of ex.gruposSecundarios) volume[g] = (volume[g] ?? 0) + 0.5;
    }
  }
  return volume;
}

/** Aderência de treino: % de sessões planejadas efetivamente concluídas. */
export function aderenciaTreino(sessoes: SessaoTreino[], perfil: Perfil, dias = 7): number {
  const limite = new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);
  const feitas = sessoes.filter((s) => s.concluida && s.data >= limite).length;
  const planejadas = Math.max(1, Math.round((perfil.diasPorSemana * dias) / 7));
  return Math.min(100, Math.round((feitas / planejadas) * 100));
}

export interface Sequencia {
  diasConsecutivos: number;
  semanasConsecutivas: number;
  treinosNaSemana: number;
  metaSemanal: number;
}

/** Sequência de semanas em que a meta de treinos foi cumprida (com tolerância de 1). */
export function calcularSequencia(sessoes: SessaoTreino[], perfil: Perfil): Sequencia {
  const metas = Math.max(2, perfil.diasPorSemana - 1);
  const porSemana = new Map<string, number>();
  for (const s of sessoes.filter((x) => x.concluida)) {
    const chave = chaveSemana(s.data);
    porSemana.set(chave, (porSemana.get(chave) ?? 0) + 1);
  }
  let semanas = 0;
  const cursor = inicioDaSemana(new Date());
  // Considera a semana atual apenas se a meta já foi batida.
  const chaveAtual = cursor.toISOString().slice(0, 10);
  if ((porSemana.get(chaveAtual) ?? 0) >= metas) semanas += 1;
  for (let i = 1; i <= 520; i++) {
    const d = new Date(cursor);
    d.setDate(d.getDate() - i * 7);
    const chave = chaveSemana(d);
    if ((porSemana.get(chave) ?? 0) >= metas) semanas += 1;
    else break;
  }
  const treinosNaSemana = porSemana.get(chaveAtual) ?? 0;

  // Dias consecutivos com registro (treino ou diário) = sequência de engajamento.
  const diasComRegistro = new Set<string>();
  for (const s of sessoes.filter((x) => x.concluida)) diasComRegistro.add(s.data);
  let dias = 0;
  for (let i = 0; i <= 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const chave = d.toISOString().slice(0, 10);
    if (diasComRegistro.has(chave)) dias += 1;
    else if (i > 0) break;
  }
  return { diasConsecutivos: dias, semanasConsecutivas: semanas, treinosNaSemana, metaSemanal: metas };
}

export interface ResumoSemanaAtual {
  treinosFeitos: number;
  treinosPlanejados: number;
  volumeKg: number;
  kcalMedia: number;
  proteinaMedia: number;
  pesoMedio: number | null;
  variacaoPeso: number | null;
  aguaMediaMl: number;
  registrosDias: number;
}

/** Resumo da semana corrente usado no painel e nas revisões. */
export function resumoSemana(opts: {
  sessoes: SessaoTreino[];
  registros: RegistroAlimentar[];
  pesos: RegistroPeso[];
  hidratacao: { data: string; ml: number }[];
  perfil: Perfil;
  metasKcal: number;
  metasProteina: number;
}): ResumoSemanaAtual {
  const { sessoes, registros, pesos, hidratacao, perfil, metasKcal, metasProteina } = opts;
  const inicio = inicioDaSemana();
  const inicioStr = inicio.toISOString().slice(0, 10);
  const sessoesSemana = sessoes.filter((s) => s.concluida && s.data >= inicioStr);
  const registrosSemana = registros.filter((r) => r.data >= inicioStr);
  const kcalPorDia = new Map<string, number>();
  const protPorDia = new Map<string, number>();
  for (const r of registrosSemana) {
    kcalPorDia.set(r.data, (kcalPorDia.get(r.data) ?? 0) + r.kcal);
    protPorDia.set(r.data, (protPorDia.get(r.data) ?? 0) + r.proteina);
  }
  const pesosSemana = pesos.filter((p) => p.data >= inicioStr);
  const semanaAnterior = pesos.filter((p) => p.data >= new Date(inicio.getTime() - 7 * 86400000).toISOString().slice(0, 10) && p.data < inicioStr);
  const pesoMedio = pesosSemana.length ? Math.round((pesosSemana.reduce((a, b) => a + b.pesoKg, 0) / pesosSemana.length) * 10) / 10 : null;
  const pesoAnterior = semanaAnterior.length ? semanaAnterior.reduce((a, b) => a + b.pesoKg, 0) / semanaAnterior.length : null;
  const aguaSemana = hidratacao.filter((h) => h.data >= inicioStr);
  const diasRegistrados = new Set([...kcalPorDia.keys()]).size;

  return {
    treinosFeitos: sessoesSemana.length,
    treinosPlanejados: perfil.diasPorSemana,
    volumeKg: volumeTotal(sessoesSemana),
    kcalMedia: diasRegistrados ? Math.round([...kcalPorDia.values()].reduce((a, b) => a + b, 0) / diasRegistrados) : 0,
    proteinaMedia: diasRegistrados ? Math.round([...protPorDia.values()].reduce((a, b) => a + b, 0) / diasRegistrados) : 0,
    pesoMedio,
    variacaoPeso: pesoMedio !== null && pesoAnterior !== null ? Math.round((pesoMedio - pesoAnterior) * 10) / 10 : null,
    aguaMediaMl: aguaSemana.length ? Math.round(aguaSemana.reduce((a, b) => a + b.ml, 0) / aguaSemana.length) : 0,
    registrosDias: diasRegistrados,
  };
}

/** Variação de medidas entre dois pontos (primeiro e último registro do período). */
export function variacaoMedidas(medidas: MedidasCorporais[], de: string, ate: string): Record<string, number> {
  const doPeriodo = medidas.filter((m) => m.data >= de && m.data <= ate).sort((a, b) => a.data.localeCompare(b.data));
  if (doPeriodo.length < 2) return {};
  const primeiro = doPeriodo[0];
  const ultimo = doPeriodo[doPeriodo.length - 1];
  const campos: (keyof MedidasCorporais)[] = ['cinturaCm', 'quadrilCm', 'peitoCm', 'bracoCm', 'coxaCm', 'panturrilhaCm', 'ombroCm', 'abdomenCm'];
  const variacoes: Record<string, number> = {};
  for (const campo of campos) {
    const a = primeiro[campo] as number | null | undefined;
    const b = ultimo[campo] as number | null | undefined;
    if (typeof a === 'number' && typeof b === 'number') {
      variacoes[campo] = Math.round((b - a) * 10) / 10;
    }
  }
  return variacoes;
}

export interface PrevisaoMeta {
  kgRestantes: number;
  kgPorSemana: number;
  semanas: number;
  dataPrevista: string | null;
  noCaminho: boolean;
  mensagem: string;
  progressoPct: number;
}

/** Previsão realista da meta de peso usando a tendência observada. */
export function previsaoMeta(opts: {
  pesoInicialKg: number;
  pesoAtualKg: number;
  pesoMetaKg?: number | null;
  pesos: RegistroPeso[];
  kgPorSemanaPlanejado: number;
}): PrevisaoMeta | null {
  const { pesoInicialKg, pesoAtualKg, pesoMetaKg, pesos, kgPorSemanaPlanejado } = opts;
  if (!pesoMetaKg) return null;
  const emagrecendo = pesoMetaKg < pesoInicialKg;
  const totalPerder = Math.abs(pesoMetaKg - pesoInicialKg);
  const jaFeito = emagrecendo ? pesoInicialKg - pesoAtualKg : pesoAtualKg - pesoInicialKg;
  const kgRestantes = Math.abs(pesoMetaKg - pesoAtualKg);

  const ultimos = pesos.slice(-28);
  let kgPorSemana = kgPorSemanaPlanejado;
  if (ultimos.length >= 6) {
    const metade = Math.floor(ultimos.length / 2);
    const primeiros = ultimos.slice(0, metade).reduce((a, b) => a + b.pesoKg, 0) / metade;
    const segundos = ultimos.slice(metade).reduce((a, b) => a + b.pesoKg, 0) / (ultimos.length - metade);
    const semanasObservadas = Math.max(1, (ultimos.length - metade) / 2);
    const observado = (segundos - primeiros) / semanasObservadas;
    const naDirecao = emagrecendo ? observado < 0 : observado > 0;
    if (naDirecao) kgPorSemana = Math.abs(observado);
  }
  const velocidade = Math.max(0.05, kgPorSemana);
  const semanas = Math.ceil(kgRestantes / velocidade);
  const dataPrevista = new Date(Date.now() + semanas * 7 * 86400000).toISOString().slice(0, 10);
  const esperadoNaVelocidade = Math.abs(kgPorSemanaPlanejado) * Math.max(1, ultimos.length / 2);
  const noCaminho = jaFeito >= esperadoNaVelocidade * 0.5;
  const progressoPct = clamp(Math.round((jaFeito / Math.max(0.1, totalPerder)) * 100), 0, 100);
  return {
    kgRestantes: Math.round(kgRestantes * 10) / 10,
    kgPorSemana: Math.round(velocidade * 100) / 100,
    semanas,
    dataPrevista,
    noCaminho,
    mensagem: noCaminho
      ? `Nesse ritmo (${Math.round(velocidade * 100) / 100} kg/semana) você chega na meta em ~${semanas} semanas.`
      : `O ritmo atual (~${Math.round(velocidade * 100) / 100} kg/semana) está abaixo do esperado. Vamos ajustar calorias e passos.`,
    progressoPct,
  };
}

/** Estimativa de calorias queimadas em atividade a partir de METs. */
export function itensCalculadora(): { id: string; nome: string; mets: number }[] {
  return [
    { id: 'caminhada-leve', nome: 'Caminhada leve (4 km/h)', mets: 3.5 },
    { id: 'caminhada-rapida', nome: 'Caminhada rápida (6 km/h)', mets: 5 },
    { id: 'corrida-8', nome: 'Corrida 8 km/h', mets: 8.3 },
    { id: 'corrida-12', nome: 'Corrida 12 km/h', mets: 11.5 },
    { id: 'bicicleta-leve', nome: 'Bicicleta leve', mets: 5.8 },
    { id: 'bicicleta-forte', nome: 'Bicicleta forte', mets: 10 },
    { id: 'natacao', nome: 'Natação moderada', mets: 7 },
    { id: 'musculacao-moderada', nome: 'Musculação moderada', mets: 5 },
    { id: 'musculacao-intensa', nome: 'Musculação intensa', mets: 6.5 },
    { id: 'hiit', nome: 'HIIT / intervalado', mets: 9.5 },
    { id: 'pular-corda', nome: 'Pular corda', mets: 11 },
    { id: 'funcional', nome: 'Treino funcional / circuito', mets: 8 },
    { id: 'escalada', nome: 'Escalada', mets: 8 },
    { id: 'yoga', nome: 'Yoga', mets: 3 },
    { id: 'pilates', nome: 'Pilates', mets: 3.5 },
    { id: 'dança', nome: 'Dança', mets: 5.5 },
    { id: 'futebol', nome: 'Futebol', mets: 8 },
    { id: 'limpeza', nome: 'Tarefas domésticas', mets: 3 },
  ];
}

export function caloriasAtividade(mets: number, pesoKg: number, minutos: number): number {
  return Math.round(((mets * 3.5 * pesoKg) / 200) * minutos);
}

/** Resumo consolidado para o painel: última sessão, próximo treino, destaques. */
export function estatisticasGerais(sessoes: SessaoTreino[], checkins: CheckIn[]): {
  totalSessoes: number;
  totalSeries: number;
  volumeHistorico: number;
  duracaoMedia: number;
  ultimaSessao: SessaoTreino | null;
  esforcoMedio: number | null;
  revisoesFeitas: number;
} {
  const validas = sessõesValidas(sessoes);
  const ordenadas = [...validas].sort((a, b) => b.data.localeCompare(a.data));
  const comEsforco = validas.filter((s) => typeof s.esforcoPercebido === 'number');
  return {
    totalSessoes: validas.length,
    totalSeries: validas.reduce((acc, s) => acc + s.seriesConcluidas, 0),
    volumeHistorico: volumeTotal(validas),
    duracaoMedia: validas.length ? Math.round(validas.reduce((acc, s) => acc + s.duracaoMin, 0) / validas.length) : 0,
    ultimaSessao: ordenadas[0] ?? null,
    esforcoMedio: comEsforco.length ? Math.round((comEsforco.reduce((acc, s) => acc + (s.esforcoPercebido ?? 0), 0) / comEsforco.length) * 10) / 10 : null,
    revisoesFeitas: checkins.length,
  };
}
