import type {
  CheckIn,
  EstadoApp,
  MetasNutricionais,
  Perfil,
  PlanoSemanal,
  RegistroAlimentar,
  RevisaoMensal,
  SessaoTreino,
} from '@/types';
import {
  aderenciaTreino,
  chaveSemana,
  diasEntre,
  estatisticasGerais,
  hoje,
  pesoMedioPeriodo,
  prsNoPeriodo,
  resumoSemana,
  variacaoMedidas,
  volumeTotal,
} from '@/lib/estatisticas';
import { calcularImc, classificarImc, clamp } from '@/lib/calculadoras';
import { aderenciaNutricional, resumirRegistrosPorDia } from '@/lib/motorNutricional';

export interface ContextoRevisao {
  perfil: Perfil;
  metas: MetasNutricionais;
  plano: PlanoSemanal | null;
  sessoes: SessaoTreino[];
  registros: RegistroAlimentar[];
  pesos: EstadoApp['registrosPeso'];
  medidas: EstadoApp['medidas'];
  hidratacao: EstadoApp['hidratacao'];
  checkins: CheckIn[];
  revisoes: RevisaoMensal[];
  referencia?: Date;
}

const OBJETIVO_SEMANAL: Record<Perfil['objetivo'], { min: number; max: number; alvo: number; rotulo: string }> = {
  emagrecimento: { min: -0.01, max: -0.003, alvo: -0.007, rotulo: 'perder 0,3% a 1% do peso por semana' },
  hipertrofia: { min: 0.001, max: 0.005, alvo: 0.0025, rotulo: 'ganhar 0,1% a 0,5% do peso por semana' },
  recomposicao: { min: -0.004, max: 0, alvo: -0.002, rotulo: 'peso quase estável com cintura diminuindo' },
  manutencao: { min: -0.002, max: 0.002, alvo: 0, rotulo: 'manter o peso e evoluir nas cargas' },
  saude: { min: -0.004, max: 0.002, alvo: 0, rotulo: 'melhorar condicionamento e consistência' },
  performance: { min: -0.002, max: 0.003, alvo: 0.001, rotulo: 'ganhos de desempenho com peso controlado' },
};

export function diasDesdeUltimaRevisao(estado: Pick<EstadoApp, 'ultimaRevisaoSemanal'>, referencia = new Date()): number {
  if (!estado.ultimaRevisaoSemanal) return 999;
  return diasEntre(estado.ultimaRevisaoSemanal, referencia.toISOString().slice(0, 10));
}

export function revisaoSemanalPendente(estado: Pick<EstadoApp, 'ultimaRevisaoSemanal' | 'preferencias'>, referencia = new Date()): { pendente: boolean; motivo: string } {
  const dias = diasDesdeUltimaRevisao(estado, referencia);
  if (dias >= 7) {
    return {
      pendente: true,
      motivo: dias === 999 ? 'Você ainda não fez sua primeira revisão semanal.' : `Já se passaram ${dias} dias desde sua última revisão semanal.`,
    };
  }
  return { pendente: false, motivo: `Próxima revisão em ${7 - dias} dia(s).` };
}

export function revisaoMensalPendente(estado: Pick<EstadoApp, 'ultimaRevisaoMensal'>, referencia = new Date()): { pendente: boolean; motivo: string } {
  if (!estado.ultimaRevisaoMensal) return { pendente: true, motivo: 'Ainda não existe revisão mensal. Faça a primeira depois de 4 semanas de dados.' };
  const dias = diasEntre(estado.ultimaRevisaoMensal, referencia.toISOString().slice(0, 10));
  if (dias >= 28) return { pendente: true, motivo: `Já se passaram ${dias} dias desde a última revisão mensal.` };
  return { pendente: false, motivo: `Próxima revisão mensal em ${28 - dias} dia(s).` };
}

/**
 * Revisão semanal: olha os 7 dias, compara com o esperado para o objetivo,
 * decide os ajustes (calorias, volume, cardio) e gera um plano de ação.
 */
export function gerarRevisaoSemanal(ctx: ContextoRevisao): CheckIn {
  const referencia = ctx.referencia ?? new Date();
  const dias = 7;
  const fim = referencia.toISOString().slice(0, 10);
  const inicio = new Date(referencia.getTime() - dias * 86400000).toISOString().slice(0, 10);
  const duasSemanasAtras = new Date(referencia.getTime() - 2 * dias * 86400000).toISOString().slice(0, 10);

  const resumo = resumoSemana({
    sessoes: ctx.sessoes,
    registros: ctx.registros,
    pesos: ctx.pesos,
    hidratacao: ctx.hidratacao,
    perfil: ctx.perfil,
    metasKcal: ctx.metas.calorias,
    metasProteina: ctx.metas.proteinaG,
  });

  const pesoAtual = pesoMedioPeriodo(ctx.pesos, inicio, fim) ?? ctx.perfil.pesoKg;
  const pesoAnterior = pesoMedioPeriodo(ctx.pesos, duasSemanasAtras, inicio) ?? pesoAtual;
  const variacao = Math.round((pesoAtual - pesoAnterior) * 10) / 10;
  const variacaoPct = pesoAnterior > 0 ? (pesoAtual - pesoAnterior) / pesoAnterior : 0;
  const aderenciaT = aderenciaTreino(ctx.sessoes, ctx.perfil, dias);
  const aderenciaN = aderenciaNutricional(ctx.registros, ctx.metas, dias);
  const faixa = OBJETIVO_SEMANAL[ctx.perfil.objetivo];

  const atualizacoes: string[] = [];
  const alertas: string[] = [];
  const decisoes: string[] = [];

  // ── Peso ──
  if (ctx.pesos.filter((p) => p.data >= inicio).length >= 3) {
    if (variacaoPct < faixa.min) {
      atualizacoes.push(
        `Você perdeu ${Math.abs(variacao)} kg (${Math.abs(Math.round(variacaoPct * 1000) / 10)}%) — mais rápido que o ideal para ${faixa.rotulo}.`,
      );
      decisoes.push('Aumentar 150 kcal/dia (prioridade em carboidrato nos dias de treino) para proteger massa muscular.');
      alertas.push('Perda muito rápida aumenta risco de perder músculo, cabelo e força. Vamos frear um pouco.');
    } else if (variacaoPct > faixa.max && ctx.perfil.objetivo === 'emagrecimento' && Math.abs(variacao) < 0.3) {
      // Peso praticamente estável: quase sempre é platô, não ganho de peso.
      if (resumo.kcalMedia && resumo.kcalMedia <= ctx.metas.calorias * 1.05) {
        atualizacoes.push(`Peso praticamente estável (${variacao} kg) com calorias dentro da meta: sinal clássico de platô.`);
        decisoes.push('Ajustar déficit: -120 kcal/dia ou +1.500 passos/dia (escolha o que custa menos esforço na sua rotina).');
      } else {
        atualizacoes.push(`Peso estável — a média de ${resumo.kcalMedia} kcal ficou acima da meta de ${ctx.metas.calorias} kcal.`);
        decisoes.push('Manter as calorias da meta e reforçar o registro das refeições: o ajuste primeiro vem da aderência.');
      }
      alertas.push('Platô detectado: 2 a 3 semanas sem mudança na média de peso exigem ajuste — o app já calculou o próximo passo.');
    } else if (variacaoPct > faixa.max) {
      atualizacoes.push(`Ganho de ${variacao} kg na semana, acima do alvo para ${faixa.rotulo}.`);
      decisoes.push('Reduzir 120 kcal/dia e manter a proteína alta para o ganho ser mais de músculo que de gordura.');
    } else if (variacaoPct === 0 && ctx.perfil.objetivo === 'emagrecimento') {
      // Peso estável: verifica se a média calórica explica
      if (resumo.kcalMedia && resumo.kcalMedia <= ctx.metas.calorias * 1.05) {
        atualizacoes.push('Peso estável e calorias dentro da meta: seu gasto real provavelmente é menor do que estimamos.');
        decisoes.push('Ajustar déficit: -120 kcal/dia ou +1.500 passos/dia (escolha a opção que te custa menos esforço).');
      } else {
        atualizacoes.push(`Peso estável — a média de ${resumo.kcalMedia} kcal ficou acima da meta de ${ctx.metas.calorias} kcal.`);
        decisoes.push('Manter as calorias da meta e reforçar o registro das refeições: o ajuste primeiro vem da aderência.');
      }
    } else {
      atualizacoes.push(`Variação de ${variacao} kg na semana — dentro da faixa ideal para o seu objetivo.`);
      decisoes.push('Manter a estratégia atual: calorias e volume de treino seguem iguais.');
    }
  } else {
    alertas.push('Poucos registros de peso nesta semana: pese-se 3-4x em jejum para as decisões serem confiáveis.');
  }

  // ── Treino ──
  if (aderenciaT >= 85) {
    atualizacoes.push(`Treino em dia: ${resumo.treinosFeitos} de ${resumo.treinosPlanejados} sessões (${aderenciaT}% de aderência).`);
    decisoes.push(
      ctx.perfil.experiencia === 'iniciante'
        ? 'Adicionar 1 série nos exercícios principais para consolidar o estímulo.'
        : 'Aplicar sobrecarga progressiva: +2,5 kg nos principais que você completou no topo da faixa.',
    );
  } else if (aderenciaT >= 60) {
    atualizacoes.push(`Aderência de treino em ${aderenciaT}% — razoável, com espaço para melhorar.`);
    decisoes.push(`Blindar 2 horários fixos na agenda para treinar (${ctx.perfil.diasPorSemana} sessões). Não falhar duas vezes seguidas.`);
  } else {
    alertas.push(`Aderência de treino em ${aderenciaT}%: o plano precisa caber na sua rotina real.`);
    decisoes.push(`Simplificar: reduzir para ${Math.max(2, Math.min(ctx.perfil.diasPorSemana, 3))} sessões por semana e treinos de 45 min até a constância voltar.`);
  }

  if (resumo.volumeKg > 0) {
    atualizacoes.push(`Volume levantado na semana: ${resumo.volumeKg.toLocaleString('pt-BR')} kg.`);
  }

  // ── Nutrição ──
  const deficitProteina = ctx.metas.proteinaG - resumo.proteinaMedia;
  if (resumo.registrosDias >= 3) {
    if (deficitProteina > 15) {
      alertas.push(`Proteína média de ${resumo.proteinaMedia} g — ${deficitProteina} g abaixo da meta (${ctx.metas.proteinaG} g).`);
      decisoes.push('Adicionar 1 porção proteica extra por dia (whey, iogurte proteico, 3 ovos ou 150 g de frango).');
    } else {
      atualizacoes.push(`Proteína média de ${resumo.proteinaMedia} g — dentro do ideal.`);
    }
    if (resumo.kcalMedia > ctx.metas.calorias * 1.12) {
      alertas.push(`Média de ${resumo.kcalMedia} kcal ficou acima da meta de ${ctx.metas.calorias} kcal.`);
      decisoes.push('Revisar as refeições de maior impacto (bebidas e beliscos fora do plano) antes de cortar comida que nutre.');
    }
  } else {
    alertas.push('Registre suas refeições ao menos 4 dias nesta semana: sem dado não há ajuste confiável.');
  }

  if (resumo.aguaMediaMl && resumo.aguaMediaMl < ctx.metas.aguaMl * 0.8) {
    alertas.push(`Hidratação média de ${resumo.aguaMediaMl} ml — meta é ${ctx.metas.aguaMl} ml.`);
    decisoes.push('Deixar uma garrafa de 1 L na mesa e beber 2 antes do jantar.');
  }

  // ── Recuperação ──
  const esforcos = ctx.sessoes.filter((s) => s.data >= inicio && typeof s.esforcoPercebido === 'number').map((s) => s.esforcoPercebido as number);
  const esforcoMedio = esforcos.length ? esforcos.reduce((a, b) => a + b, 0) / esforcos.length : null;
  if (esforcoMedio !== null && esforcoMedio >= 9) {
    alertas.push(`Percepção de esforço média de ${Math.round(esforcoMedio * 10) / 10}/10 — treinos muito perto da falha em tudo.`);
    decisoes.push('Aplicar semana de deload agora: reduza o volume em 40% e a carga em 10%.');
  }

  const resumoTexto = [
    `Semana avaliada: ${inicio} a ${fim}.`,
    `Treinos: ${resumo.treinosFeitos}/${resumo.treinosPlanejados} (${aderenciaT}%). Volume: ${resumo.volumeKg.toLocaleString('pt-BR')} kg.`,
    resumo.kcalMedia ? `Calorias: média de ${resumo.kcalMedia} kcal (meta ${ctx.metas.calorias}).` : 'Sem registros alimentares suficientes.',
    resumo.pesoMedio ? `Peso médio: ${resumo.pesoMedio} kg (${variacao >= 0 ? '+' : ''}${variacao} kg).` : 'Sem pesagens suficientes.',
    decisoes.length ? `Próxima semana: ${decisoes.length} ajuste(s) aplicado(s).` : 'Próxima semana: manter a estratégia.',
  ].join(' ');

  return {
    id: `checkin-${fim}-${Date.now()}`,
    data: hoje(),
    tipo: 'semanal',
    semana: (ctx.checkins.filter((c) => c.tipo === 'semanal').length ?? 0) + 1,
    aderenciaTreino: aderenciaT,
    aderenciaNutricao: aderenciaN,
    pesoMedioKg: pesoAtual,
    variacaoPesoKg: variacao,
    kcalMedia: resumo.kcalMedia,
    proteinaMedia: resumo.proteinaMedia,
    volumeTotalKg: resumo.volumeKg,
    treinosFeitos: resumo.treinosFeitos,
    treinosPlanejados: resumo.treinosPlanejados,
    atualizacoes,
    alertas,
    decisoes,
    resumo: resumoTexto,
  };
}

/** Ajuste calórico recomendado pela revisão, aplicável às metas. */
export function ajusteCaloricoDaRevisao(checkin: CheckIn): number {
  for (const decisao of checkin.decisoes) {
    const aumento = decisao.match(/Aumentar (\d+) kcal/);
    if (aumento) return Number(aumento[1]);
    const reducao = decisao.match(/[Rr]eduzir (\d+) kcal/);
    if (reducao) return -Number(reducao[1]);
    if (decisao.startsWith('Ajustar déficit')) return -120;
  }
  return 0;
}

export function aplicarAjusteCalorico(metas: MetasNutricionais, delta: number): MetasNutricionais {
  if (delta === 0) return metas;
  const calorias = Math.max(1200, metas.calorias + delta);
  const proteinaG = metas.proteinaG;
  const gorduraG = metas.gorduraG;
  let carboG = Math.round((calorias - proteinaG * 4 - gorduraG * 9) / 4);
  if (carboG < 60) carboG = 60;
  return {
    ...metas,
    calorias,
    carboG,
    ajusteCaloricoPct: Math.round(((calorias - metas.tdee) / metas.tdee) * 100),
    atualizadoEm: new Date().toISOString(),
    observacoes: [...metas.observacoes, `Revisão semanal: ${delta > 0 ? '+' : ''}${delta} kcal aplicado ao plano.`],
  };
}

/**
 * Revisão mensal: recalcula metabolismo com o novo peso, avalia composição,
 * fecha o mesociclo, atualiza metas e propõe os objetivos do próximo mês.
 */
export function gerarRevisaoMensal(ctx: ContextoRevisao): RevisaoMensal {
  const referencia = ctx.referencia ?? new Date();
  const fim = referencia.toISOString().slice(0, 10);
  const inicio = new Date(referencia.getTime() - 28 * 86400000).toISOString().slice(0, 10);
  const mes = new Date(referencia).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const pesosDoMes = ctx.pesos.filter((p) => p.data >= inicio && p.data <= fim);
  const pesosOrdenados = [...ctx.pesos].sort((a, b) => a.data.localeCompare(b.data));
  // Peso inicial = média das pesagens dos primeiros 7 dias do mês avaliado;
  // se não houver, usa a última pesagem antes do período (ou o peso do perfil).
  const fimJanelaInicial = new Date(referencia.getTime() - 21 * 86400000).toISOString().slice(0, 10);
  const doInicio = pesosOrdenados.filter((p) => p.data >= inicio && p.data <= fimJanelaInicial);
  const anteriorAoPeriodo = pesosOrdenados.filter((p) => p.data < inicio).slice(-1)[0];
  const pesoInicial = doInicio.length
    ? Math.round((doInicio.reduce((a, b) => a + b.pesoKg, 0) / doInicio.length) * 10) / 10
    : anteriorAoPeriodo?.pesoKg ?? ctx.perfil.pesoKg;
  const pesoFinal = pesoMedioPeriodo(ctx.pesos, inicio, fim) ?? ctx.perfil.pesoKg;
  const deltaPeso = Math.round((pesoFinal - pesoInicial) * 10) / 10;

  const medidasVariacao = variacaoMedidas(ctx.medidas, inicio, fim);
  const sessoesDoMes = ctx.sessoes.filter((s) => s.concluida && s.data >= inicio && s.data <= fim);
  const prs = prsNoPeriodo(ctx.sessoes, inicio, fim);
  const aderenciaT = aderenciaTreino(ctx.sessoes, ctx.perfil, 28);
  const aderenciaN = aderenciaNutricional(ctx.registros, ctx.metas, 28);
  const resumo = resumirRegistrosPorDia(ctx.registros.filter((r) => r.data >= inicio));
  const diasComRegistro = Object.keys(resumo).length;
  const kcalMedia = diasComRegistro ? Math.round(Object.values(resumo).reduce((a, b) => a + b.kcal, 0) / diasComRegistro) : 0;

  // Estimativa de composição: assume que ~80% da perda em déficit vem de gordura.
  const pgAtual = ctx.metas.percentualGorduraEstimado;
  let percentualGorduraFinal = pgAtual;
  let deltaMassaMagra = 0;
  if (pgAtual !== null) {
    const gorduraInicial = (pesoInicial * pgAtual) / 100;
    const perdaGordura = deltaPeso < 0 ? Math.abs(deltaPeso) * 0.8 : 0;
    const ganhoGordura = deltaPeso > 0 ? deltaPeso * 0.4 : 0;
    const gorduraFinal = Math.max(3, gorduraInicial - perdaGordura + ganhoGordura);
    percentualGorduraFinal = Math.round((gorduraFinal / pesoFinal) * 1000) / 10;
    const massaMagraInicial = pesoInicial - gorduraInicial;
    deltaMassaMagra = Math.round((pesoFinal - gorduraFinal - massaMagraInicial) * 10) / 10;
  }

  const imcFinal = calcularImc(pesoFinal, ctx.perfil.alturaCm);
  const stats = estatisticasGerais(sessoesDoMes, ctx.checkins);
  const variacaoPct = pesoInicial > 0 ? (deltaPeso / pesoInicial) * 100 : 0;

  const ajustes: string[] = [];
  const metasProximoMes: string[] = [];
  const narrativa: string[] = [];

  // Recalcula metabolismo com o peso novo (isso muda metas de calorias).
  ajustes.push(
    `Metabolismo recalculado com ${pesoFinal} kg: TMB ${ctx.metas.tmb} kcal → ${Math.round(ctx.metas.tmb + deltaPeso * 10)} kcal estimada (peso corporal total afeta a TMB em ~10 kcal por kg).`,
  );
  const novoPeso = pesoFinal;
  const novoTmb = Math.round(ctx.metas.tmb + deltaPeso * 10);
  const novoTdee = Math.round(novoTmb * ctx.metas.fatorAtividade);
  const ajusteNovo = Math.round(novoTdee * (ctx.metas.ajusteCaloricoPct / 100));
  const novasCalorias = Math.max(1200, novoTdee + ajusteNovo);
  if (Math.abs(novasCalorias - ctx.metas.calorias) >= 50) {
    ajustes.push(`Meta calórica do próximo mês: ${ctx.metas.calorias} → ${novasCalorias} kcal (ajuste automático pela mudança de peso).`);
  }

  // Direção do mês
  if (ctx.perfil.objetivo === 'emagrecimento') {
    if (variacaoPct <= -1.5 && variacaoPct >= -4.5) {
      narrativa.push(`Mês muito bem executado: ${Math.abs(deltaPeso)} kg perdidos (${Math.abs(Math.round(variacaoPct * 10) / 10)}% do peso). Essa é a faixa ideal de 0,5-1% por semana.`);
      metasProximoMes.push('Manter o ritmo de perda atual e não reduzir mais calorias neste mês.');
    } else if (variacaoPct < -4.5) {
      narrativa.push(`Perda de ${Math.abs(Math.round(variacaoPct * 10) / 10)}% do peso em 4 semanas foi mais agressiva que o recomendado.`);
      metasProximoMes.push('Reduzir a velocidade da perda: +150 kcal/dia para proteger massa magra.');
      ajustes.push('Déficit reduzido em 150 kcal para segurança metabólica e preservação de músculo.');
    } else if (variacaoPct > -1.5) {
      narrativa.push(`A perda ficou abaixo do esperado (${Math.abs(Math.round(variacaoPct * 10) / 10)}% em 4 semanas). Não é fracasso — é informação.`);
      metasProximoMes.push('Ajustar o gasto: aumentar passos diários em 1.500 e revisar o fim de semana.');
      ajustes.push('Cardio leve aumentado para 4 sessões semanais e meta de passos +1.500/dia.');
    }
  } else if (ctx.perfil.objetivo === 'hipertrofia') {
    if (deltaPeso >= 1 && deltaPeso <= 2.5) {
      narrativa.push(`Ganho de ${deltaPeso} kg no mês — ritmo ideal para ganho de massa com pouco acúmulo de gordura.`);
      metasProximoMes.push('Subir 2,5-5 kg nos exercícios principais em pelo menos 3 exercícios.');
    } else if (deltaPeso > 2.5) {
      narrativa.push(`Ganho de ${deltaPeso} kg no mês: acima do ideal. Parte provavelmente é gordura e retenção.`);
      metasProximoMes.push('Segurar o ganho: manter calorias e focar em elevar cargas e qualidade do treino.');
      ajustes.push('Superávit reduzido para +5% nas próximas 4 semanas.');
    } else {
      narrativa.push('Peso praticamente estável: pode ser recomposição (bom!) ou superávit insuficiente.');
      metasProximoMes.push('Garantir o superávit: +150 kcal/dia e conferir se está deixando refeições sem registrar.');
    }
  } else if (ctx.perfil.objetivo === 'recomposicao') {
    const cintura = medidasVariacao.cinturaCm ?? 0;
    narrativa.push(`Peso variou ${deltaPeso} kg e a cintura ${cintura <= 0 ? 'reduziu' : 'aumentou'} ${Math.abs(cintura)} cm. ${deltaPeso <= 0 && cintura <= 0 ? 'Clássico sinal de recomposição.' : 'Vamos ajustar para acelerar o resultado.'}`);
    metasProximoMes.push('Manter proteína em 2,3 g/kg e progressão de carga em todos os principais.');
  } else {
    narrativa.push(`Mês focado em consistência e saúde. Você treinou ${sessoesDoMes.length} vezes e manteve o peso em ${pesoFinal} kg (variação de ${deltaPeso} kg).`);
    metasProximoMes.push('Manter 150 min de cardio moderado por semana e 2 sessões de força.');
  }

  // Aderência
  if (aderenciaT < 60) {
    ajustes.push(`Aderência de treino de ${aderenciaT}%: reduzir a divisão para 3 dias por semana no próximo mês.`);
  } else if (aderenciaT >= 85) {
    ajustes.push(`Aderência de treino de ${aderenciaT}%: liberado aumentar volume em 10-15% no próximo mesociclo.`);
  }
  if (aderenciaN < 60 && diasComRegistro >= 5) {
    ajustes.push('A aderência alimentar ficou baixa: simplificar o plano para 3 refeições-base repetidas com variação nos temperos.');
  }

  // PRs
  if (prs.length) {
    narrativa.push(`${prs.length} recorde(s) pessoal(is) no mês: ${prs.slice(0, 3).map((p) => `${p.nome} (${p.cargaKg} kg)`).join(', ')}${prs.length > 3 ? ` e mais ${prs.length - 3}` : ''}.`);
    metasProximoMes.push(`Bater PR novamente em ${prs[0].nome}: alvo ${Math.round(prs[0].cargaKg * 1.05)} kg.`);
  }

  const volumeMes = volumeTotal(sessoesDoMes);

  // Novo mesociclo + deload
  const mesesDeTreino = Math.floor(ctx.revisoes.length);
  const deload = mesesDeTreino > 0 && mesesDeTreino % 3 === 0;
  const novoMesociclo = (ctx.plano?.mesociclo ?? 1) + 1;
  if (deload) {
    ajustes.push('Deload programado para a primeira semana do próximo mesociclo: -40% de volume e -10% de carga.');
  }

  metasProximoMes.push(`Registrar ${ctx.perfil.diasPorSemana} treinos por semana e o peso em pelo menos 12 dias do mês.`);
  metasProximoMes.push(`Fechar o mês com volume acumulado acima de ${Math.round(Math.max(1, volumeMes) * 1.05).toLocaleString('pt-BR')} kg.`);

  narrativa.push(
    `Composição: IMC ${imcFinal} (${classificarImc(imcFinal)})${percentualGorduraFinal !== null ? `, gordura estimada em ${percentualGorduraFinal}%` : ''}${deltaMassaMagra ? `, massa magra ${deltaMassaMagra > 0 ? '+' : ''}${deltaMassaMagra} kg` : ''}.`,
  );

  return {
    id: `revisao-${fim}-${Date.now()}`,
    mes,
    geradoEm: new Date().toISOString(),
    mesociclo: ctx.plano?.mesociclo ?? 1,
    pesoInicialKg: Math.round(pesoInicial * 10) / 10,
    pesoFinalKg: Math.round(novoPeso * 10) / 10,
    deltaPesoKg: deltaPeso,
    deltaCinturaCm: medidasVariacao.cinturaCm ?? 0,
    deltaMassaMagraKg: deltaMassaMagra,
    imcFinal,
    percentualGorduraFinal,
    volumeTotalKg: volumeMes,
    prs: prs.map((p) => ({ exercicio: p.nome, cargaKg: p.cargaKg, data: p.data })),
    aderenciaTreino: aderenciaT,
    aderenciaNutricao: aderenciaN,
    kcalMedia,
    metasProximoMes,
    ajustes,
    novoMesociclo,
    deload,
    narrativa,
  };
}

/** Resumo para o cartão do painel. */
export function resumoRevisoes(checkins: CheckIn[], revisoes: RevisaoMensal[]) {
  const ultimaSemanal = checkins.filter((c) => c.tipo === 'semanal').slice(-1)[0] ?? null;
  const ultimaMensal = revisoes.slice(-1)[0] ?? null;
  return {
    ultimaSemanal,
    ultimaMensal,
    totalSemanais: checkins.filter((c) => c.tipo === 'semanal').length,
    totalMensais: revisoes.length,
    mediaAderenciaTreino: checkins.length ? Math.round(checkins.reduce((a, c) => a + c.aderenciaTreino, 0) / checkins.length) : 0,
    mediaAderenciaNutricao: checkins.length ? Math.round(checkins.reduce((a, c) => a + c.aderenciaNutricao, 0) / checkins.length) : 0,
  };
}

export function chaveDaSemanaAtual(referencia = new Date()): string {
  return chaveSemana(referencia);
}

export function clampPercentual(valor: number): number {
  return clamp(valor, 0, 100);
}

export function objetivoSemanalRotulo(objetivo: Perfil['objetivo']): string {
  return OBJETIVO_SEMANAL[objetivo].rotulo;
}
