import type { EstadoApp, MetasNutricionais, PlanoSemanal } from '@/types';
import { aderenciaTreino, chaveSemana, estatisticasGerais, hoje, pesosPorSemana, resumoSemana } from '@/lib/estatisticas';
import { aderenciaNutricional } from '@/lib/motorNutricional';
import { revisaoMensalPendente, revisaoSemanalPendente } from '@/lib/revisoes';

export interface Insight {
  id: string;
  tipo: 'positivo' | 'alerta' | 'sugestao' | 'info';
  titulo: string;
  texto: string;
  icone: string;
  acao?: { rotulo: string; rota: string };
  prioridade: number;
}

/**
 * Motor de insights: lê o estado do usuário e devolve orientações
 * priorizadas, no estilo de um treinador olhando seus dados.
 */
export function gerarInsights(estado: EstadoApp, plano: PlanoSemanal | null, metas: MetasNutricionais | null): Insight[] {
  const insights: Insight[] = [];
  if (!estado.perfil || !metas) return insights;
  const perfil = estado.perfil;

  const resumo = resumoSemana({
    sessoes: estado.sessoes,
    registros: estado.registrosAlimentares,
    pesos: estado.registrosPeso,
    hidratacao: estado.hidratacao,
    perfil,
    metasKcal: metas.calorias,
    metasProteina: metas.proteinaG,
  });

  // ── Revisões pendentes ──
  const semanal = revisaoSemanalPendente(estado);
  if (semanal.pendente) {
    insights.push({
      id: 'revisao-semanal',
      tipo: 'sugestao',
      titulo: 'Sua revisão semanal está pronta',
      texto: `${semanal.motivo} Em 2 minutos o app ajusta calorias, volume e cardio com base nos seus dados.`,
      icone: 'clipboard-check',
      acao: { rotulo: 'Fazer revisão semanal', rota: '/revisoes' },
      prioridade: 95,
    });
  }
  const mensal = revisaoMensalPendente(estado);
  if (mensal.pendente && estado.checkins.length >= 3) {
    insights.push({
      id: 'revisao-mensal',
      tipo: 'sugestao',
      titulo: 'Revisão mensal disponível',
      texto: mensal.motivo,
      icone: 'calendar-check',
      acao: { rotulo: 'Ver revisão mensal', rota: '/revisoes' },
      prioridade: 80,
    });
  }

  // ── Treino ──
  const sessoesValidas = estado.sessoes.filter((s) => s.concluida);
  const ultima = [...sessoesValidas].sort((a, b) => b.data.localeCompare(a.data))[0];
  const diasSemTreinar = ultima ? Math.round((Date.now() - new Date(ultima.data).getTime()) / 86400000) : 999;
  if (!ultima) {
    insights.push({
      id: 'primeiro-treino',
      tipo: 'info',
      titulo: 'Seu primeiro treino está te esperando',
      texto: 'Abra a aba Treino e comece pelo Dia 1. Não precisa ser perfeito — precisa ser feito.',
      icone: 'play',
      acao: { rotulo: 'Começar treino', rota: '/treinos' },
      prioridade: 90,
    });
  } else if (diasSemTreinar >= 4) {
    insights.push({
      id: 'pausa-longa',
      tipo: 'alerta',
      titulo: `Faz ${diasSemTreinar} dias desde seu último treino`,
      texto: 'Comece por um treino mais curto hoje (reduza 30% do volume). O objetivo é retomar o ritmo, não recuperar o tempo perdido.',
      icone: 'clock',
      acao: { rotulo: 'Ver treino de hoje', rota: '/treinos' },
      prioridade: 85,
    });
  } else if (resumo.treinosFeitos >= resumo.treinosPlanejados && resumo.treinosFeitos > 0) {
    insights.push({
      id: 'semana-completa',
      tipo: 'positivo',
      titulo: 'Meta de treinos da semana batida',
      texto: `${resumo.treinosFeitos} sessões concluídas com ${resumo.volumeKg.toLocaleString('pt-BR')} kg de volume. Recupere bem: sono e proteína são parte do treino.`,
      icone: 'trophy',
      prioridade: 60,
    });
  }

  const aderenciaT = aderenciaTreino(estado.sessoes, perfil, 28);
  if (aderenciaT > 0 && aderenciaT < 60 && sessoesValidas.length >= 3) {
    insights.push({
      id: 'aderencia-baixa',
      tipo: 'sugestao',
      titulo: 'Vamos ajustar o plano à sua rotina',
      texto: `Sua aderência dos últimos 28 dias está em ${aderenciaT}%. Treinos mais curtos e menos dias costumam render mais que um plano ideal que não cabe na agenda.`,
      icone: 'calendar',
      acao: { rotulo: 'Ajustar plano', rota: '/config' },
      prioridade: 70,
    });
  }

  const stats = estatisticasGerais(estado.sessoes, estado.checkins);
  if (stats.esforcoMedio !== null && stats.esforcoMedio >= 9) {
    insights.push({
      id: 'esforco-alto',
      tipo: 'alerta',
      titulo: 'Treinos muito perto da falha em tudo',
      texto: 'Falhar em todas as séries gera fadiga sem estímulo extra. Alvo: 1-3 repetições na reserva nos compostos e 0-1 nos isolamentos.',
      icone: 'activity',
      prioridade: 65,
    });
  }

  // ── Nutrição ──
  const registrosHoje = estado.registrosAlimentares.filter((r) => r.data === hoje());
  const kcalHoje = registrosHoje.reduce((a, b) => a + b.kcal, 0);
  const proteinaHoje = registrosHoje.reduce((a, b) => a + b.proteina, 0);
  if (kcalHoje > 0) {
    if (proteinaHoje < metas.proteinaG * 0.5 && kcalHoje < metas.calorias * 0.75) {
      insights.push({
        id: 'proteina-hoje',
        tipo: 'sugestao',
        titulo: `Faltam ${Math.round(metas.proteinaG - proteinaHoje)} g de proteína hoje`,
        texto: 'Sugestões rápidas: 1 scoop de whey (25 g), 3 ovos (19 g), 200 g de iogurte proteico (20 g) ou 150 g de frango (46 g).',
        icone: 'beef',
        acao: { rotulo: 'Registrar refeição', rota: '/nutricao' },
        prioridade: 75,
      });
    }
    if (kcalHoje > metas.calorias * 1.05) {
      insights.push({
        id: 'kcal-estourou',
        tipo: 'info',
        titulo: 'Você passou da meta calórica de hoje',
        texto: 'Sem drama: uma refeição mais calórica não apaga a semana. Ajuste a próxima refeição e siga o plano — compensar com jejum radical atrapalha mais do que ajuda.',
        icone: 'info',
        prioridade: 40,
      });
    }
  } else if (estado.registrosAlimentares.length > 0) {
    insights.push({
      id: 'registrar-refeicao',
      tipo: 'sugestao',
      titulo: 'Nada registrado hoje',
      texto: 'Registrar leva 20 segundos e é o que permite o app ajustar suas metas com precisão na revisão semanal.',
      icone: 'utensils',
      acao: { rotulo: 'Abrir diário', rota: '/nutricao' },
      prioridade: 55,
    });
  }

  const aguaHoje = estado.hidratacao.find((h) => h.data === hoje())?.ml ?? 0;
  if (aguaHoje < metas.aguaMl * 0.5) {
    insights.push({
      id: 'agua-hoje',
      tipo: 'info',
      titulo: `Hidratação em ${(aguaHoje / 1000).toFixed(1).replace('.', ',')} L de ${(metas.aguaMl / 1000).toFixed(1).replace('.', ',')} L`,
      texto: 'Beba 500 ml agora e mantenha a garrafa à vista. Desidratação leve já reduz força e aumenta a percepção de esforço.',
      icone: 'droplets',
      acao: { rotulo: 'Registrar água', rota: '/nutricao' },
      prioridade: 45,
    });
  }

  const aderenciaN = aderenciaNutricional(estado.registrosAlimentares, metas, 14);
  if (estado.registrosAlimentares.length > 10 && aderenciaN >= 70) {
    insights.push({
      id: 'nutricao-boa',
      tipo: 'positivo',
      titulo: `Aderência alimentar de ${aderenciaN}% nos últimos 14 dias`,
      texto: 'É exatamente essa consistência que produz resultado. Continue assim e ajuste apenas se o peso estagnar por 3 semanas.',
      icone: 'check-circle',
      prioridade: 35,
    });
  }

  // ── Progresso e platôs ──
  const semanas = pesosPorSemana(estado.registrosPeso);
  if (semanas.length >= 4) {
    const ultimas = semanas.slice(-4);
    const delta = Math.round((ultimas[ultimas.length - 1].media - ultimas[0].media) * 10) / 10;
    if (Math.abs(delta) < 0.3 && perfil.objetivo === 'emagrecimento') {
      insights.push({
        id: 'plato',
        tipo: 'alerta',
        titulo: 'Platô detectado nas últimas 3-4 semanas',
        texto: 'Peso médio praticamente estável. Faça a revisão semanal para aplicar o ajuste: -120 kcal ou +1.500 passos por dia.',
        icone: 'pause-circle',
        acao: { rotulo: 'Ajustar agora', rota: '/revisoes' },
        prioridade: 78,
      });
    } else if (delta !== 0) {
      insights.push({
        id: 'tendencia-peso',
        tipo: delta < 0 === (perfil.objetivo === 'emagrecimento') ? 'positivo' : 'info',
        titulo: `Tendência de peso: ${delta > 0 ? '+' : ''}${delta} kg em 4 semanas`,
        texto:
          delta < 0 === (perfil.objetivo === 'emagrecimento')
            ? 'Você está na direção que escolheu. Mantenha o plano e olhe a média semanal, não o dia.'
            : 'A tendência não está na direção da sua meta. Revise calorias, aderência e passos.',
        icone: 'trending-up',
        prioridade: 50,
      });
    }
  } else if (estado.registrosPeso.length < 3) {
    insights.push({
      id: 'registrar-peso',
      tipo: 'info',
      titulo: 'Registre seu peso 3x por semana',
      texto: 'Uma pesagem isolada diz pouco; a média semanal mostra a verdade e evita decisões precipitadas.',
      icone: 'scale',
      acao: { rotulo: 'Registrar peso', rota: '/progresso' },
      prioridade: 42,
    });
  }

  // ── Progressão de carga ──
  const sugestoesDeCarga = plano?.dias.flatMap((d) => d.exercicios.filter((e) => (e.cargaSugeridaKg ?? 0) > 0)).length ?? 0;
  if (sugestoesDeCarga > 0 && (plano?.ajustes?.length ?? 0) > 0) {
    insights.push({
      id: 'progressao',
      tipo: 'positivo',
      titulo: 'Cargas atualizadas para esta semana',
      texto: plano?.ajustes?.slice(0, 2).join(' ') ?? '',
      icone: 'trending-up',
      acao: { rotulo: 'Ver plano', rota: '/treinos' },
      prioridade: 66,
    });
  }

  // ── Semana em andamento ──
  const chaveAtual = chaveSemana(new Date());
  const diasDaSemanaPassados = estado.sessoes.filter((s) => s.concluida && chaveSemana(s.data) === chaveAtual).length;
  if (diasDaSemanaPassados > 0 && diasDaSemanaPassados < perfil.diasPorSemana && new Date().getDay() >= 4) {
    insights.push({
      id: 'faltam-treinos',
      tipo: 'sugestao',
      titulo: `Faltam ${perfil.diasPorSemana - diasDaSemanaPassados} treino(s) para fechar a semana`,
      texto: 'Programe os dias restantes agora na agenda. Quem marca horário treina — quem confia na disposição, nem sempre.',
      icone: 'calendar',
      acao: { rotulo: 'Ver plano semanal', rota: '/plano-semanal' },
      prioridade: 72,
    });
  }

  return insights.sort((a, b) => b.prioridade - a.prioridade);
}

export function mensagemMotivacional(estado: EstadoApp): string {
  const total = estado.sessoes.filter((s) => s.concluida).length;
  if (total === 0) return 'O melhor treino é o que começa. Vamos ao primeiro?';
  if (total < 5) return 'A primeira semana é sobre aparecer. Séries registradas já mostram que você apareceu.';
  if (total < 20) return 'O hábito está se formando: cada treino agora vale mais que o anterior.';
  if (total < 50) return 'Você já é a pessoa que treina. Agora é sobre progressão e consistência.';
  return 'Constância é o nome disso. Poucos chegam aqui — siga ajustando e subindo cargas.';
}
