import type { Conquista, EstadoApp } from '@/types';

/** Conquistas avaliadas de forma declarativa contra o estado do app. */
export const CONQUISTAS: Conquista[] = [
  { id: 'primeiro-treino', titulo: 'Primeiro passo', descricao: 'Conclua seu primeiro treino registrado.', icone: 'sparkles', categoria: 'treino', xp: 40, regra: { tipo: 'sessoes', alvo: 1 } },
  { id: 'cinco-treinos', titulo: 'Pegando o ritmo', descricao: 'Conclua 5 treinos.', icone: 'dumbbell', categoria: 'treino', xp: 80, regra: { tipo: 'sessoes', alvo: 5 } },
  { id: 'vinte-treinos', titulo: 'Constância de ferro', descricao: 'Conclua 20 treinos.', icone: 'medal', categoria: 'treino', xp: 200, regra: { tipo: 'sessoes', alvo: 20 } },
  { id: 'cinquenta-treinos', titulo: 'Meio caminho da lenda', descricao: 'Conclua 50 treinos.', icone: 'trophy', categoria: 'treino', xp: 500, regra: { tipo: 'sessoes', alvo: 50 } },
  { id: 'cem-treinos', titulo: 'Centenário', descricao: 'Conclua 100 treinos.', icone: 'crown', categoria: 'treino', xp: 1200, regra: { tipo: 'sessoes', alvo: 100 } },
  { id: 'streak-2', titulo: 'Duas semanas seguidas', descricao: 'Fique 2 semanas consecutivas cumprindo seus treinos.', icone: 'flame', categoria: 'consistencia', xp: 120, regra: { tipo: 'streak_semanas', alvo: 2 } },
  { id: 'streak-4', titulo: 'Um mês de rotina', descricao: '4 semanas consecutivas de aderência.', icone: 'flame', categoria: 'consistencia', xp: 260, regra: { tipo: 'streak_semanas', alvo: 4 } },
  { id: 'streak-12', titulo: 'Hábito instalado', descricao: '12 semanas consecutivas de aderência.', icone: 'zap', categoria: 'consistencia', xp: 900, regra: { tipo: 'streak_semanas', alvo: 12 } },
  { id: 'streak-8', titulo: 'Bimestre forte', descricao: '8 semanas seguidas treinando.', icone: 'zap', categoria: 'consistencia', xp: 550, regra: { tipo: 'streak_semanas', alvo: 8 } },
  { id: 'volume-10k', titulo: '10 toneladas', descricao: 'Acumule 10.000 kg de volume total levantado.', icone: 'weight', categoria: 'treino', xp: 150, regra: { tipo: 'volume', alvo: 10_000 } },
  { id: 'volume-100k', titulo: '100 toneladas', descricao: 'Acumule 100.000 kg de volume total.', icone: 'weight', categoria: 'treino', xp: 600, regra: { tipo: 'volume', alvo: 100_000 } },
  { id: 'volume-500k', titulo: 'Meia tonelada de mil', descricao: 'Acumule 500.000 kg de volume total.', icone: 'weight', categoria: 'treino', xp: 1500, regra: { tipo: 'volume', alvo: 500_000 } },
  { id: 'peso-1', titulo: 'Pesou, mediu, evoluiu', descricao: 'Registre seu peso pela primeira vez.', icone: 'scale', categoria: 'progresso', xp: 30, regra: { tipo: 'peso_registros', alvo: 1 } },
  { id: 'peso-10', titulo: 'Dados não mentem', descricao: 'Registre o peso 10 vezes.', icone: 'trending-up', categoria: 'progresso', xp: 100, regra: { tipo: 'peso_registros', alvo: 10 } },
  { id: 'peso-40', titulo: 'Série histórica', descricao: 'Registre o peso 40 vezes.', icone: 'trending-up', categoria: 'progresso', xp: 300, regra: { tipo: 'peso_registros', alvo: 40 } },
  { id: 'medidas-1', titulo: 'Fita métrica em ação', descricao: 'Registre suas medidas corporais.', icone: 'ruler', categoria: 'progresso', xp: 40, regra: { tipo: 'medidas', alvo: 1 } },
  { id: 'medidas-6', titulo: 'Composição acompanhada', descricao: 'Registre medidas 6 vezes.', icone: 'ruler', categoria: 'progresso', xp: 160, regra: { tipo: 'medidas', alvo: 6 } },
  { id: 'refeicoes-20', titulo: 'Diário começando', descricao: 'Registre 20 refeições.', icone: 'apple', categoria: 'nutricao', xp: 70, regra: { tipo: 'refeicoes', alvo: 20 } },
  { id: 'refeicoes-100', titulo: 'Diário consistente', descricao: 'Registre 100 refeições.', icone: 'apple', categoria: 'nutricao', xp: 250, regra: { tipo: 'refeicoes', alvo: 100 } },
  { id: 'refeicoes-300', titulo: 'Nutrição sob controle', descricao: 'Registre 300 refeições.', icone: 'apple', categoria: 'nutricao', xp: 700, regra: { tipo: 'refeicoes', alvo: 300 } },
  { id: 'dicas-5', titulo: 'Estudante', descricao: 'Leia 5 dicas do app.', icone: 'book-open', categoria: 'conhecimento', xp: 40, regra: { tipo: 'dicas_lidas', alvo: 5 } },
  { id: 'dicas-20', titulo: 'Bem informado', descricao: 'Leia 20 dicas do app.', icone: 'book-open', categoria: 'conhecimento', xp: 140, regra: { tipo: 'dicas_lidas', alvo: 20 } },
  { id: 'dicas-40', titulo: 'Cientista do próprio corpo', descricao: 'Leia 40 dicas do app.', icone: 'graduation-cap', categoria: 'conhecimento', xp: 320, regra: { tipo: 'dicas_lidas', alvo: 40 } },
  { id: 'revisao-1', titulo: 'Primeira revisão', descricao: 'Faça sua primeira revisão semanal.', icone: 'clipboard-check', categoria: 'progresso', xp: 60, regra: { tipo: 'revisoes', alvo: 1 } },
  { id: 'revisao-4', titulo: 'Ajustando a rota', descricao: 'Faça 4 revisões (semanais ou mensais).', icone: 'clipboard-check', categoria: 'progresso', xp: 200, regra: { tipo: 'revisoes', alvo: 4 } },
  { id: 'revisao-12', titulo: 'Piloto automático', descricao: 'Faça 12 revisões.', icone: 'clipboard-check', categoria: 'progresso', xp: 600, regra: { tipo: 'revisoes', alvo: 12 } },
  { id: 'agua-7', titulo: 'Hidratado', descricao: 'Bata a meta de água em 7 dias.', icone: 'droplets', categoria: 'nutricao', xp: 120, regra: { tipo: 'agua', alvo: 7 } },
  { id: 'agua-30', titulo: 'Fonte de água', descricao: 'Bata a meta de água em 30 dias.', icone: 'droplets', categoria: 'nutricao', xp: 400, regra: { tipo: 'agua', alvo: 30 } },
  { id: 'primeiro-pr', titulo: 'Recorde pessoal', descricao: 'Bata um recorde pessoal de carga.', icone: 'award', categoria: 'treino', xp: 150, regra: { tipo: 'pr', alvo: 1 } },
  { id: 'pr-10', titulo: 'Colecionador de PRs', descricao: 'Bata 10 recordes pessoais.', icone: 'award', categoria: 'treino', xp: 450, regra: { tipo: 'pr', alvo: 10 } },
];

export interface ProgressoConquistas {
  xp: number;
  nivel: number;
  tituloNivel: string;
  xpProximoNivel: number;
  xpNoNivel: number;
  progressoPct: number;
}

const TITULOS_NIVEL = [
  'Primeiros passos',
  'Iniciante dedicado',
  'Praticante constante',
  'Atleta em formação',
  'Intermediário forte',
  'Veterano da rotina',
  'Avançado consistente',
  'Especialista em execução',
  'Mestre da progressão',
  'Lenda da consistência',
];

/** XP necessário para o próximo nível cresce de forma suave (300, 450, 600...). */
export function calcularNivel(xp: number): ProgressoConquistas {
  let nivel = 1;
  let restante = xp;
  let necessario = 300;
  while (restante >= necessario && nivel < 50) {
    restante -= necessario;
    nivel += 1;
    necessario = 300 + (nivel - 1) * 150;
  }
  return {
    xp,
    nivel,
    tituloNivel: TITULOS_NIVEL[Math.min(nivel - 1, TITULOS_NIVEL.length - 1)],
    xpProximoNivel: necessario,
    xpNoNivel: restante,
    progressoPct: Math.round((restante / necessario) * 100),
  };
}

export interface MetricasConquistas {
  sessoes: number;
  volume: number;
  streakSemanas: number;
  streakDias: number;
  pesoRegistros: number;
  medidas: number;
  dicasLidas: number;
  revisoes: number;
  agua: number;
  refeicoes: number;
  pr: number;
}

const CHAVE_METRICA: Record<Conquista['regra']['tipo'], keyof MetricasConquistas> = {
  sessoes: 'sessoes',
  streak_semanas: 'streakSemanas',
  streak_dias: 'streakDias',
  volume: 'volume',
  pr: 'pr',
  peso_registros: 'pesoRegistros',
  dicas_lidas: 'dicasLidas',
  medidas: 'medidas',
  revisoes: 'revisoes',
  agua: 'agua',
  refeicoes: 'refeicoes',
};

/** Avalia quais conquistas o usuário já merece e devolve as novas. */
export function avaliarConquistas(metricas: MetricasConquistas, desbloqueadas: string[]): Conquista[] {
  const set = new Set(desbloqueadas);
  return CONQUISTAS.filter((c) => {
    if (set.has(c.id)) return false;
    const valor = metricas[CHAVE_METRICA[c.regra.tipo]] ?? 0;
    return valor >= c.regra.alvo;
  });
}

export function conquistaPorId(id: string): Conquista | undefined {
  return CONQUISTAS.find((c) => c.id === id);
}

/** XP ganho por ações do dia a dia (também exibido na UI). */
export const XP_ACOES = {
  treinoConcluido: 60,
  registroRefeicao: 8,
  metaAgua: 15,
  registroPeso: 20,
  revisaoSemanal: 80,
  revisaoMensal: 150,
  dicaLida: 12,
} as const;

export function calcularMetricasBasicas(estado: Pick<EstadoApp, 'sessoes' | 'registrosPeso' | 'medidas' | 'dicasLidas' | 'checkins' | 'revisoes' | 'registrosAlimentares' | 'hidratacao'>, extras: { streakSemanas: number; streakDias: number; prs: number; aguaMetas: number }): MetricasConquistas {
  const volume = estado.sessoes.reduce((acc, s) => acc + (s.volumeTotalKg || 0), 0);
  return {
    sessoes: estado.sessoes.filter((s) => s.concluida).length,
    volume: Math.round(volume),
    streakSemanas: extras.streakSemanas,
    streakDias: extras.streakDias,
    pesoRegistros: estado.registrosPeso.length,
    medidas: estado.medidas.length,
    dicasLidas: estado.dicasLidas.length,
    revisoes: estado.checkins.length + estado.revisoes.length,
    agua: extras.aguaMetas,
    refeicoes: estado.registrosAlimentares.length,
    pr: extras.prs,
  };
}
