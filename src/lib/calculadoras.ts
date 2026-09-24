/**
 * Calculadoras fisiológicas e motor de metas.
 * Referências: Mifflin-St Jeor (1990), Katch-McArdle, FAO/OMS, ACSM,
 * US Navy (percentual de gordura), Epley/Brzycki (1RM), Tanaka (FC máx),
 * ISSN (proteína), meta-análises de déficit/superávit calórico.
 */

import type {
  DistribuicaoRefeicao,
  GrupoMuscular,
  NivelAtividade,
  Objetivo,
  Perfil,
  ProjecaoMeta,
  Sexo,
} from '@/types';

export const FATORES_ATIVIDADE: Record<NivelAtividade, { fator: number; rotulo: string; passos: string }> = {
  sedentario: { fator: 1.2, rotulo: 'Sedentário', passos: 'até 5.000 passos/dia' },
  leve: { fator: 1.375, rotulo: 'Levemente ativo', passos: '5.000 a 7.500 passos/dia' },
  moderado: { fator: 1.55, rotulo: 'Moderadamente ativo', passos: '7.500 a 10.000 passos/dia' },
  intenso: { fator: 1.725, rotulo: 'Muito ativo', passos: '10.000 a 14.000 passos/dia' },
  atleta: { fator: 1.9, rotulo: 'Atleta / trabalho físico', passos: 'acima de 14.000 passos/dia' },
};

/** Calorias de segurança: nunca prescrever abaixo destes pisos. */
export const PISO_CALORICO: Record<Sexo, number> = { feminino: 1200, masculino: 1500 };

export function arredondar(valor: number, casas = 0): number {
  const fator = 10 ** casas;
  return Math.round(valor * fator) / fator;
}

export function clamp(valor: number, min: number, max: number): number {
  return Math.min(Math.max(valor, min), max);
}

/** Taxa metabólica basal — Mifflin-St Jeor. */
export function tmbMifflin(sexo: Sexo, pesoKg: number, alturaCm: number, idade: number): number {
  const base = 10 * pesoKg + 6.25 * alturaCm - 5 * idade;
  return Math.round(sexo === 'masculino' ? base + 5 : base - 161);
}

/** TMB com base na massa magra — Katch-McArdle. */
export function tmbKatchMcardle(massaMagraKg: number): number {
  return Math.round(370 + 21.6 * massaMagraKg);
}

/** TMB por Cunningham (massa magra). */
export function tmbCunningham(massaMagraKg: number): number {
  return Math.round(500 + 22 * massaMagraKg);
}

/**
 * TMB combinada: quando há percentual de gordura confiável, faz a média
 * entre Mifflin-St Jeor e Katch-McArdle (reduz o erro de cada equação).
 */
export function calcularTmb(perfil: Pick<Perfil, 'sexo' | 'pesoKg' | 'alturaCm' | 'idade' | 'percentualGordura'>): number {
  const mifflin = tmbMifflin(perfil.sexo, perfil.pesoKg, perfil.alturaCm, perfil.idade);
  if (perfil.percentualGordura && perfil.percentualGordura > 3 && perfil.percentualGordura < 60) {
    const massaMagra = perfil.pesoKg * (1 - perfil.percentualGordura / 100);
    const katch = tmbKatchMcardle(massaMagra);
    return Math.round((mifflin + katch) / 2);
  }
  return mifflin;
}

export function massaMagraKg(pesoKg: number, percentualGordura?: number | null): number {
  if (!percentualGordura) return pesoKg * 0.78;
  return arredondar(pesoKg * (1 - percentualGordura / 100), 1);
}

/** IMC e classificação (OMS). */
export function calcularImc(pesoKg: number, alturaCm: number): number {
  const m = alturaCm / 100;
  if (m <= 0) return 0;
  return arredondar(pesoKg / (m * m), 1);
}

export function classificarImc(imc: number): string {
  if (imc < 18.5) return 'Abaixo do peso';
  if (imc < 25) return 'Peso saudável';
  if (imc < 30) return 'Sobrepeso';
  if (imc < 35) return 'Obesidade grau I';
  if (imc < 40) return 'Obesidade grau II';
  return 'Obesidade grau III';
}

/**
 * Percentual de gordura pelo método da Marinha (US Navy) — usa cintura,
 * pescoço (e quadril para mulheres). Precisa de medidas em cm.
 */
export function percentualGorduraNavy(opts: {
  sexo: Sexo;
  alturaCm: number;
  cinturaCm: number;
  pescocoCm: number;
  quadrilCm?: number | null;
}): number | null {
  const { sexo, alturaCm, cinturaCm, pescocoCm, quadrilCm } = opts;
  if (!alturaCm || !cinturaCm || !pescocoCm) return null;
  try {
    if (sexo === 'masculino') {
      const cintura = cinturaCm - pescocoCm;
      if (cintura <= 0) return null;
      const pg = 495 / (1.0324 - 0.19077 * Math.log10(cintura) + 0.15456 * Math.log10(alturaCm)) - 450;
      return pg > 2 && pg < 65 ? arredondar(pg, 1) : null;
    }
    if (!quadrilCm) return null;
    const soma = cinturaCm + quadrilCm - pescocoCm;
    if (soma <= 0) return null;
    const pg = 495 / (1.29579 - 0.35004 * Math.log10(soma) + 0.221 * Math.log10(alturaCm)) - 450;
    return pg > 5 && pg < 70 ? arredondar(pg, 1) : null;
  } catch {
    return null;
  }
}

/** Faixa de peso saudável pelo IMC (18,5 a 24,9) — referência, não sentença. */
export function faixaPesoIdeal(alturaCm: number): [number, number] {
  const m = alturaCm / 100;
  return [arredondar(18.5 * m * m, 1), arredondar(24.9 * m * m, 1)];
}

/** Fórmulas clássicas de peso ideal (referência antropométrica). */
export function pesoIdealRobinson(sexo: Sexo, alturaCm: number): number {
  const polegadasAcimaDe152 = Math.max(0, (alturaCm - 152.4) / 2.54);
  const base = sexo === 'masculino' ? 52 : 49;
  const porPolegada = sexo === 'masculino' ? 1.9 : 1.7;
  return arredondar(base + porPolegada * polegadasAcimaDe152, 1);
}

/** 1RM estimado — Epley (mais preciso entre 1-10 repetições). */
export function calcularUmRm(pesoKg: number, reps: number): number {
  if (reps <= 1) return arredondar(pesoKg, 1);
  return arredondar(pesoKg * (1 + reps / 30), 1);
}

/** Tabela de repetições × % de 1RM (Epley invertido). */
export function cargaPorPercentualDe1Rm(umRm: number, reps: number): number {
  return arredondar(umRm / (1 + reps / 30), 1);
}

/** Frequência cardíaca máxima — Tanaka (mais precisa que 220 - idade). */
export function fcMaxima(idade: number): number {
  return Math.round(208 - 0.7 * idade);
}

export interface ZonaCardio {
  nome: string;
  min: number;
  max: number;
  descricao: string;
}

/** Zonas de treino (Karvonen com FC de reserva). */
export function zonasCardio(idade: number, fcRepouso = 65): ZonaCardio[] {
  const fcmax = fcMaxima(idade);
  const reserva = fcmax - fcRepouso;
  const zona = (nome: string, min: number, max: number, descricao: string): ZonaCardio => ({
    nome,
    min: Math.round(fcRepouso + reserva * min),
    max: Math.round(fcRepouso + reserva * max),
    descricao,
  });
  return [
    zona('Z1 — Recuperação', 0.5, 0.6, 'Caminhada leve, aquecimento e volta à calma.'),
    zona('Z2 — Queima de gordura', 0.6, 0.7, 'Ritmo confortável de conversa: base do trabalho aeróbio.'),
    zona('Z3 — Aeróbio', 0.7, 0.8, 'Respiração mais forte, ainda sustentável por muito tempo.'),
    zona('Z4 — Limiar', 0.8, 0.9, 'Desconfortável e forte: melhora condicionamento e tolerância ao lactato.'),
    zona('Z5 — Máximo', 0.9, 1.0, 'Tiros curtos: potência e VO₂máx. Use com moderação.'),
  ];
}

/** Consumo de água: 35 ml/kg + reposição de treino (500-750 ml/h). */
export function aguaDiariaMl(pesoKg: number, minutosTreino = 0): number {
  const base = pesoKg * 35;
  const treino = (minutosTreino / 60) * 600;
  return Math.round((base + treino) / 50) * 50;
}

export function fibraDiariaG(calorias: number): number {
  return Math.round((calorias / 1000) * 14);
}

export function sodioDiarioMg(calorias: number): number {
  return Math.min(2300, Math.round(calorias * 1.2));
}

export interface AjusteObjetivo {
  percentual: number;
  rotulo: string;
  descricao: string;
}

/**
 * Ajuste calórico por objetivo. Percentuais conservadores baseados em
 * meta-análises de perda de gordura preservando massa magra e de ganho
 * de massa com mínimo acúmulo de gordura.
 */
export function ajusteCalorico(opts: {
  objetivo: Objetivo;
  percentualGordura?: number | null;
  sexo: Sexo;
}): AjusteObjetivo {
  const { objetivo, percentualGordura, sexo } = opts;
  const pg = percentualGordura ?? null;
  switch (objetivo) {
    case 'emagrecimento':
      if (pg !== null && pg < 12 && sexo === 'masculino') {
        return { percentual: -0.12, rotulo: '-12%', descricao: 'Déficit moderado para preservar massa magra com percentual de gordura já baixo.' };
      }
      if (pg !== null && pg < 20 && sexo === 'feminino') {
        return { percentual: -0.12, rotulo: '-12%', descricao: 'Déficit moderado: você já tem percentual de gordura saudável, foco em preservar músculo.' };
      }
      return { percentual: -0.2, rotulo: '-20%', descricao: 'Déficit calórico moderado: perda consistente de gordura sem perder força.' };
    case 'hipertrofia':
      return { percentual: 0.12, rotulo: '+12%', descricao: 'Superávit controlado: ganho de massa com ganho de gordura mínimo.' };
    case 'recomposicao':
      return { percentual: -0.05, rotulo: '-5%', descricao: 'Leve déficit com proteína alta: perde gordura e ganha músculo ao mesmo tempo.' };
    case 'performance':
      return { percentual: 0.05, rotulo: '+5%', descricao: 'Leve superávit para sustentar volume de treino alto.' };
    case 'saude':
    case 'manutencao':
    default:
      return { percentual: 0, rotulo: 'manutenção', descricao: 'Calorias de manutenção com foco em qualidade alimentar e consistência.' };
  }
}

/** Proteína alvo (g/kg) por objetivo e contexto. */
export function proteinaPorKg(opts: {
  objetivo: Objetivo;
  experiencia: Perfil['experiencia'];
  percentualGordura?: number | null;
}): number {
  const { objetivo, experiencia, percentualGordura } = opts;
  let g = 2;
  switch (objetivo) {
    case 'emagrecimento':
      g = 2.2;
      break;
    case 'hipertrofia':
      g = 1.8;
      break;
    case 'recomposicao':
      g = 2.3;
      break;
    case 'performance':
      g = 1.9;
      break;
    default:
      g = 1.6;
  }
  if (experiencia === 'avancado') g += 0.1;
  if (percentualGordura !== null && percentualGordura !== undefined && percentualGordura > 32) {
    // Em percentuais de gordura altos, calcular sobre o peso alvo reduz exageros.
    g -= 0.3;
  }
  return arredondar(clamp(g, 1.6, 2.6), 1);
}

/** Gordura mínima saudável (g/kg). */
export function gorduraPorKg(objetivo: Objetivo): number {
  switch (objetivo) {
    case 'emagrecimento':
      return 0.7;
    case 'hipertrofia':
      return 0.9;
    default:
      return 0.8;
  }
}

const HORARIOS_PADRAO: Record<number, { nome: string; horario: string; percentual: number }[]> = {
  3: [
    { nome: 'Café da manhã', horario: '07:00', percentual: 0.3 },
    { nome: 'Almoço', horario: '12:30', percentual: 0.4 },
    { nome: 'Jantar', horario: '19:30', percentual: 0.3 },
  ],
  4: [
    { nome: 'Café da manhã', horario: '07:00', percentual: 0.25 },
    { nome: 'Almoço', horario: '12:30', percentual: 0.35 },
    { nome: 'Lanche da tarde', horario: '16:30', percentual: 0.15 },
    { nome: 'Jantar', horario: '20:00', percentual: 0.25 },
  ],
  5: [
    { nome: 'Café da manhã', horario: '07:00', percentual: 0.23 },
    { nome: 'Lanche da manhã', horario: '10:00', percentual: 0.12 },
    { nome: 'Almoço', horario: '12:30', percentual: 0.32 },
    { nome: 'Lanche da tarde', horario: '16:30', percentual: 0.13 },
    { nome: 'Jantar', horario: '20:00', percentual: 0.2 },
  ],
  6: [
    { nome: 'Café da manhã', horario: '06:30', percentual: 0.2 },
    { nome: 'Lanche da manhã', horario: '09:30', percentual: 0.12 },
    { nome: 'Almoço', horario: '12:30', percentual: 0.28 },
    { nome: 'Pré-treino', horario: '16:00', percentual: 0.1 },
    { nome: 'Pós-treino', horario: '18:30', percentual: 0.1 },
    { nome: 'Jantar', horario: '20:30', percentual: 0.2 },
  ],
};

export const NOMES_REFEICOES: Record<number, string[]> = Object.fromEntries(
  Object.entries(HORARIOS_PADRAO).map(([k, v]) => [k, v.map((r) => r.nome)]),
) as Record<number, string[]>;

/**
 * Distribui calorias e macros entre as refeições, ajustando o pré/pós-treino
 * para concentrar carboidrato quando o treino acontece.
 */
export function distribuirRefeicoes(opts: {
  refeicoes: number;
  calorias: number;
  proteinaG: number;
  carboG: number;
  gorduraG: number;
  horarioTreino: Perfil['horarioTreino'];
}): DistribuicaoRefeicao[] {
  const { calorias, proteinaG, carboG, gorduraG, horarioTreino } = opts;
  const n = clamp(Math.round(opts.refeicoes), 3, 6);
  const base = HORARIOS_PADRAO[n] ?? HORARIOS_PADRAO[4];

  // proteína é distribuída de forma quase uniforme (síntese proteica 24h),
  // com destaque para a refeição pós-treino.
  const refeicaoPreTreino = base.find((r) => r.nome.toLowerCase().includes('pré'));
  const refeicaoTreino = base.find((r) => r.nome.toLowerCase().includes('pós'));
  const pesoTreino = horarioTreino === 'noite' ? 0.05 : 0.03;

  let percentuais = base.map((r) => r.percentual);
  if (refeicaoTreino) {
    const idxTreino = base.indexOf(refeicaoTreino);
    const idxPre = refeicaoPreTreino ? base.indexOf(refeicaoPreTreino) : Math.max(0, idxTreino - 1);
    percentuais = percentuais.map((p, i) => (i === idxTreino || i === idxPre ? p + pesoTreino / 2 : p - pesoTreino / (2 * (base.length - 2))));
  }
  const somaPercentuais = percentuais.reduce((a, b) => a + b, 0);
  percentuais = percentuais.map((p) => p / somaPercentuais);

  const distribuicao: DistribuicaoRefeicao[] = base.map((refeicao, i) => {
    const pct = percentuais[i];
    const isPos = refeicao.nome.toLowerCase().includes('pós');
    const isPre = refeicao.nome.toLowerCase().includes('pré');
    const foco = isPos
      ? 'Recuperação: proteína de alto valor biológico + carboidrato para repor glicogênio.'
      : isPre
        ? 'Energia: carboidrato de digestão fácil e pouca gordura para não pesar no treino.'
        : i === 0
          ? 'Arranque metabólico: proteína + carboidrato de qualidade.'
          : 'Equilíbrio de macros e micronutrientes.';
    const caloriasRefeicao = Math.round(calorias * pct);
    const proteinaRefeicao = Math.round(((proteinaG / n) * (isPos ? 1.15 : 1)) / (1 + (isPos ? 0.15 : 0) / n));
    return {
      nome: refeicao.nome,
      horario: refeicao.horario,
      percentualCalorico: arredondar(pct * 100),
      calorias: caloriasRefeicao,
      proteinaG: proteinaRefeicao,
      carboG: Math.round((carboG * pct) / 1) || 0,
      gorduraG: Math.round(((gorduraG / n) * (isPre ? 0.7 : 1)) / (isPre ? 0.7 : 1)),
      foco,
    };
  });

  // Recompõe macros para fechar a soma exata. Importante: ajusta em uma cópia
  // ordenada, sem reordenar a lista real (senão as refeições trocam de
  // porcentagem entre si).
  const ajustar = (campo: 'proteinaG' | 'carboG' | 'gorduraG', alvo: number) => {
    const total = distribuicao.reduce((acc, r) => acc + r[campo], 0);
    let diff = alvo - total;
    const porTamanho = [...distribuicao].sort((a, b) => b.percentualCalorico - a.percentualCalorico);
    for (const refeicao of porTamanho) {
      if (diff === 0) break;
      const passo = Math.sign(diff) * Math.min(Math.abs(diff), Math.max(2, Math.round(refeicao[campo] * 0.05)));
      refeicao[campo] += passo;
      diff -= passo;
    }
    if (diff !== 0 && porTamanho[0]) porTamanho[0][campo] += diff;
  };
  ajustar('carboG', carboG);
  ajustar('proteinaG', proteinaG);
  ajustar('gorduraG', gorduraG);

  return base.map((refeicao, i) => ({ ...distribuicao[i], nome: refeicao.nome, horario: refeicao.horario }));
}

/**
 * Projeção realista da meta de peso, com alerta quando o prazo é agressivo.
 * Referências: ~0,5-1% do peso corporal por semana na perda; 0,25-0,5%
 * no ganho de massa.
 */
export function projetarMeta(opts: {
  pesoAtualKg: number;
  pesoMetaKg?: number | null;
  objetivo: Objetivo;
  prazoSemanas?: number | null;
  deficitOuSuperavitKcal: number;
}): ProjecaoMeta {
  const { pesoAtualKg, pesoMetaKg, objetivo, prazoSemanas, deficitOuSuperavitKcal } = opts;
  if (!pesoMetaKg || Math.abs(pesoMetaKg - pesoAtualKg) < 0.2) {
    return {
      direcao: 'manter',
      deltaKg: 0,
      kgPorSemana: 0,
      semanasEstimadas: 0,
      dataPrevista: null,
      viavel: true,
      alerta: 'Meta de manutenção: o foco é composição corporal, não o número da balança.',
    };
  }
  const delta = pesoMetaKg - pesoAtualKg;
  const direcao: ProjecaoMeta['direcao'] = delta < 0 ? 'perder' : 'ganhar';
  // 1 kg de gordura ≈ 7.700 kcal; no ganho, ~60% do excedente vira massa magra.
  const eficiencia = direcao === 'perder' ? 7700 : 7700 * 0.6;
  const kgPorSemanaTeorico = (Math.abs(deficitOuSuperavitKcal) * 7) / eficiencia;
  const tetoPerda = pesoAtualKg * 0.01;
  const tetoGanho = pesoAtualKg * 0.005;
  const teto = direcao === 'perder' ? tetoPerda : tetoGanho;
  const kgPorSemana = Math.max(0.1, Math.min(kgPorSemanaTeorico, teto));
  const semanasEstimadas = Math.ceil(Math.abs(delta) / kgPorSemana);
  const dataPrevista = new Date(Date.now() + semanasEstimadas * 7 * 86400000).toISOString();
  const viavel = prazoSemanas ? semanasEstimadas <= prazoSemanas * 1.15 : true;
  let alerta: string | undefined;
  if (!viavel && prazoSemanas) {
    alerta = `Para chegar a ${pesoMetaKg} kg em ${prazoSemanas} semanas seria preciso ${arredondar(
      Math.abs(delta) / prazoSemanas,
      2,
    )} kg/semana — acima do limite seguro de ${arredondar(teto, 2)} kg/semana. O plano trabalha com ${arredondar(
      kgPorSemana,
      2,
    )} kg/semana e chega lá em ~${semanasEstimadas} semanas.`;
  }
  if (direcao === 'ganhar' && objetivo === 'emagrecimento') {
    alerta = 'Objetivo e meta divergem: você escolheu emagrecimento mas a meta é ganhar peso. Revise um dos dois.';
  }
  return { direcao, deltaKg: arredondar(delta, 1), kgPorSemana: arredondar(kgPorSemana, 2), semanasEstimadas, dataPrevista, viavel, alerta };
}

export interface MetasCalculadasInput extends Pick<
  Perfil,
  'sexo' | 'pesoKg' | 'alturaCm' | 'idade' | 'percentualGordura' | 'nivelAtividade' | 'objetivo' | 'experiencia' | 'refeicoesPorDia' | 'horarioTreino' | 'pesoMetaKg' | 'prazoSemanas' | 'diasPorSemana' | 'duracaoTreinoMin'
> {}

/** Motor central: transforma o perfil em metas nutricionais completas. */
export function calcularMetas(perfil: MetasCalculadasInput): import('@/types').MetasNutricionais {
  const tmb = calcularTmb(perfil);
  const fator = FATORES_ATIVIDADE[perfil.nivelAtividade].fator;
  const tdee = Math.round(tmb * fator);
  const ajuste = ajusteCalorico({ objetivo: perfil.objetivo, percentualGordura: perfil.percentualGordura, sexo: perfil.sexo });
  let calorias = Math.round(tdee * (1 + ajuste.percentual));

  const observacoes: string[] = [];
  const piso = PISO_CALORICO[perfil.sexo];
  const pisoInteligente = Math.max(piso, Math.round(tmb * 1.05));
  if (calorias < pisoInteligente) {
    observacoes.push(
      `Calorias elevadas para ${pisoInteligente} kcal: abaixo disso o risco de perder músculo, cabelo, libido e ciclar a dieta aumenta bastante.`,
    );
    calorias = pisoInteligente;
  }

  const gProteina = proteinaPorKg({ objetivo: perfil.objetivo, experiencia: perfil.experiencia, percentualGordura: perfil.percentualGordura });
  let proteinaG = Math.round(perfil.pesoKg * gProteina);
  const tetoProteina = Math.round((calorias * 0.4) / 4);
  if (proteinaG > tetoProteina) proteinaG = tetoProteina;

  const gorduraG = Math.round(perfil.pesoKg * gorduraPorKg(perfil.objetivo));
  let carboG = Math.round((calorias - proteinaG * 4 - gorduraG * 9) / 4);
  if (carboG < 60) {
    carboG = 60;
    const novoAlvo = calorias - carboG * 4 - proteinaG * 4;
    if (novoAlvo > 0) {
      observacoes.push('Gordura reduzida para acomodar o carboidrato mínimo necessário para treinar bem.');
    }
  }
  const gorduraFinal = Math.max(0, Math.round((calorias - proteinaG * 4 - carboG * 4) / 9)) || gorduraG;

  const pgEstimado =
    perfil.percentualGordura ??
    (perfil.pesoKg && perfil.alturaCm ? estimarPercentualGorduraPorImc(perfil) : null);

  const massaMagra = massaMagraKg(perfil.pesoKg, pgEstimado);
  const imc = calcularImc(perfil.pesoKg, perfil.alturaCm);
  const deficitSuperavit = calorias - tdee;

  const metas: import('@/types').MetasNutricionais = {
    tmb,
    tdee,
    fatorAtividade: fator,
    caloriasManutencao: tdee,
    ajusteCaloricoPct: arredondar(ajuste.percentual * 100),
    calorias,
    proteinaG,
    proteinaPorKg: gProteina,
    gorduraG: gorduraFinal,
    carboG,
    fibraG: fibraDiariaG(calorias),
    aguaMl: aguaDiariaMl(perfil.pesoKg, perfil.duracaoTreinoMin),
    sodioMg: sodioDiarioMg(calorias),
    imc,
    classificacaoImc: classificarImc(imc),
    percentualGorduraEstimado: pgEstimado ? arredondar(pgEstimado, 1) : null,
    massaMagraKg: massaMagra,
    pesoIdealKg: faixaPesoIdeal(perfil.alturaCm),
    distribuicao: distribuirRefeicoes({
      refeicoes: perfil.refeicoesPorDia,
      calorias,
      proteinaG,
      carboG,
      gorduraG: gorduraFinal,
      horarioTreino: perfil.horarioTreino,
    }),
    projecao: projetarMeta({
      pesoAtualKg: perfil.pesoKg,
      pesoMetaKg: perfil.pesoMetaKg,
      objetivo: perfil.objetivo,
      prazoSemanas: perfil.prazoSemanas,
      deficitOuSuperavitKcal: deficitSuperavit,
    }),
    observacoes,
    atualizadoEm: new Date().toISOString(),
  };
  metas.observacoes.push(ajuste.descricao);
  return metas;
}

/**
 * Estimativa de percentual de gordura a partir de IMC, idade e sexo
 * (equação de Deurenberg) — usada quando o usuário não informa dobras/medidas.
 */
export function estimarPercentualGorduraPorImc(perfil: Pick<Perfil, 'sexo' | 'idade' | 'pesoKg' | 'alturaCm'>): number {
  const imc = calcularImc(perfil.pesoKg, perfil.alturaCm);
  const sexoFator = perfil.sexo === 'masculino' ? 1 : 0;
  const pg = 1.2 * imc + 0.23 * perfil.idade - 10.8 * sexoFator - 5.4;
  return clamp(arredondar(pg, 1), 3, 60);
}

/** Gasto calórico aproximado da sessão (METs ajustados por intensidade). */
export function caloriasDaSessao(opts: {
  pesoKg: number;
  duracaoMin: number;
  modalidade: 'musculacao' | 'hiit' | 'liss' | 'misto';
  esforco?: number | null;
}): number {
  const mets: Record<string, number> = { musculacao: 5, hiit: 9, liss: 4.5, misto: 6 };
  const esforco = opts.esforco ?? 6;
  const ajuste = clamp(0.85 + (esforco - 6) * 0.05, 0.7, 1.2);
  const met = (mets[opts.modalidade] ?? 5) * ajuste;
  const kcal = (met * 3.5 * opts.pesoKg) / 200 * opts.duracaoMin;
  return Math.round(kcal);
}

/** Número de séries semanais ideal por grupo muscular (MEV → MAV). */
export function volumeAlvoPorGrupo(opts: {
  experiencia: Perfil['experiencia'];
  objetivo: Objetivo;
  grupo: GrupoMuscular;
}): { min: number; ideal: number; max: number } {
  const base = { iniciante: 10, intermediario: 14, avancado: 18 }[opts.experiencia];
  const multiplicador =
    opts.objetivo === 'hipertrofia' ? 1.15 : opts.objetivo === 'emagrecimento' ? 0.9 : opts.objetivo === 'performance' ? 1.05 : 1;
  const porGrupo: Partial<Record<GrupoMuscular, number>> = {
    biceps: 0.8,
    triceps: 0.8,
    antebraco: 0.5,
    panturrilha: 0.7,
    core: 0.7,
    trapezio: 0.6,
    gluteos: 1.05,
    posterior: 1.05,
  };
  const ideal = Math.round(base * multiplicador * (porGrupo[opts.grupo] ?? 1));
  return { min: Math.max(4, Math.round(ideal * 0.7)), ideal, max: Math.round(ideal * 1.4) };
}

/** Divisão de treino sugerida para os dias disponíveis. */
export function divisaoSugerida(dias: number, objetivo: Objetivo, experiencia: Perfil['experiencia']): string {
  if (dias <= 2) return 'Full body A/B';
  if (dias === 3) {
    if (experiencia === 'iniciante' || objetivo === 'emagrecimento' || objetivo === 'saude') return 'Full body A/B/C';
    return 'Push / Pull / Legs';
  }
  if (dias === 4) return experiencia === 'iniciante' ? 'Upper / Lower ×2' : 'Upper A / Lower A / Upper B / Lower B';
  if (dias === 5) return 'Push / Pull / Legs / Upper / Lower';
  return 'Push / Pull / Legs ×2';
}

/** Carga inicial sugerida para um exercício, respeitando experiência. */
export function cargaInicialSugerida(opts: {
  pesoCorporalKg: number;
  cargaRelativa: number;
  experiencia: Perfil['experiencia'];
  incrementoKg: number;
  sexo: Sexo;
  compostos: boolean;
}): number {
  const fatorExperiencia = { iniciante: 0.5, intermediario: 0.7, avancado: 0.85 }[opts.experiencia];
  const fatorSexo = opts.sexo === 'masculino' ? 1 : 0.7;
  const bruto = opts.pesoCorporalKg * opts.cargaRelativa * fatorExperiencia * fatorSexo;
  const passo = Math.max(0.5, opts.incrementoKg || 2.5);
  return Math.max(0, Math.round(bruto / passo) * passo);
}

export function classificarPercentualGordura(sexo: Sexo, pg: number): string {
  const tabela: [number, string][] =
    sexo === 'masculino'
      ? [
          [6, 'Essencial (atlético extremo)'],
          [14, 'Atlético'],
          [18, 'Saudável / fitness'],
          [25, 'Sobrepeso'],
          [100, 'Obesidade'],
        ]
      : [
          [14, 'Essencial (atlético extremo)'],
          [21, 'Atlético'],
          [25, 'Saudável / fitness'],
          [32, 'Sobrepeso'],
          [100, 'Obesidade'],
        ];
  return tabela.find(([limite]) => pg < limite)?.[1] ?? tabela[tabela.length - 1][1];
}
