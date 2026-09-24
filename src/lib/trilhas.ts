import type { Trilha } from '@/types';

/** Trilhas guiadas: pequenos programas de hábito e educação. */
export const TRILHAS: Trilha[] = [
  {
    id: 'primeiros-30-dias',
    titulo: 'Primeiros 30 dias na academia',
    descricao: 'Do zero ao hábito: como treinar, o que comer e como não desistir na segunda semana.',
    duracaoDias: 30,
    icone: 'rocket',
    objetivos: ['emagrecimento', 'hipertrofia', 'saude', 'recomposicao'],
    passos: [
      { titulo: 'Dia 1-3: ambientação', texto: 'Faça 2 treinos leves, apenas para conhecer os aparelhos e os movimentos. Nada de carga alta.', acao: 'Treino' },
      { titulo: 'Dia 4-10: técnica', texto: 'Use cargas que permitam 12-15 repetições fáceis. Filme 1 série de cada exercício principal e compare com a execução correta.', acao: 'Treino' },
      { titulo: 'Dia 11-20: rotina', texto: 'Fixe dias e horários. Objetivo: 3 sessões por semana sem falhar duas vezes seguidas.', acao: 'Treino' },
      { titulo: 'Dia 21-30: progressão', texto: 'Comece a registrar cargas e suba 2,5 kg quando bater o topo da faixa de repetições em todas as séries.', acao: 'Treino' },
      { titulo: 'Alimentação da trilha', texto: 'Coloque proteína em todas as refeições e comece o dia com pelo menos 25 g. Ajuste porções, não elimine grupos.', acao: 'Nutrição' },
    ],
  },
  {
    id: 'emagrecer-sem-perder-musculo',
    titulo: 'Emagrecer sem perder músculo',
    descricao: 'Protocolo de 8 semanas para perder gordura mantendo força e massa magra.',
    duracaoDias: 56,
    icone: 'flame',
    objetivos: ['emagrecimento', 'recomposicao'],
    passos: [
      { titulo: 'Semana 1-2: déficit calibrado', texto: 'Aplique déficit de 20% com proteína em 2,2 g/kg. Pese-se 4x e calcule a média semanal.', acao: 'Nutrição' },
      { titulo: 'Semana 3-4: força mantida', texto: 'Musculação 3-4x por semana com cargas progressivas. Cardio leve 3x, 30-40 min.', acao: 'Treino' },
      { titulo: 'Semana 5-6: ajuste fino', texto: 'Se a média de peso caiu menos de 0,3% por semana, reduza 100 kcal ou aumente 1.500 passos.', acao: 'Revisão' },
      { titulo: 'Semana 7: semana de alívio', texto: 'Reduza volume de treino em 40% e mantenha as calorias. Isso recupera desempenho e humor.', acao: 'Treino' },
      { titulo: 'Semana 8: reavaliação', texto: 'Compare fotos, cintura e peso médio. Decida: continuar em déficit ou subir para manutenção.', acao: 'Progresso' },
    ],
  },
  {
    id: 'ganho-de-massa-limpo',
    titulo: 'Ganho de massa limpo',
    descricao: 'Como ganhar músculo com o mínimo de gordura em 12 semanas.',
    duracaoDias: 84,
    icone: 'muscle',
    objetivos: ['hipertrofia', 'performance'],
    passos: [
      { titulo: 'Semana 1: base calórica', texto: 'Superávit de 10-12%. Proteína 1,8-2,2 g/kg, carboidrato alto nos dias de treino.', acao: 'Nutrição' },
      { titulo: 'Semana 2-4: volume crescente', texto: 'Suba 1-2 séries por grupo muscular por semana até chegar a 16-20 séries.', acao: 'Treino' },
      { titulo: 'Semana 5: deload', texto: 'Reduza 40% do volume. Mantenha as calorias e a proteína.', acao: 'Treino' },
      { titulo: 'Semana 6-10: intensificação', texto: 'Aumente a carga dos principais em 2,5-5 kg a cada 2 semanas.', acao: 'Treino' },
      { titulo: 'Semana 11-12: avaliação', texto: 'Ganho esperado: 1,5-2,5 kg com cintura estável. Se a cintura subiu muito, ajuste o excedente para +5%.', acao: 'Progresso' },
    ],
  },
  {
    id: 'sono-e-recuperacao',
    titulo: 'Sono e recuperação de atleta',
    descricao: 'Sete ajustes para dormir melhor e treinar com mais energia.',
    duracaoDias: 14,
    icone: 'moon',
    objetivos: ['hipertrofia', 'emagrecimento', 'saude', 'performance', 'recomposicao', 'manutencao'],
    passos: [
      { titulo: 'Dia 1-2: horário fixo', texto: 'Defina hora de dormir e acordar e mantenha até no fim de semana (±1h).', acao: 'Hábito' },
      { titulo: 'Dia 3-5: luz e telas', texto: 'Reduza luz forte e telas 1h antes de dormir. Use luz quente à noite.', acao: 'Hábito' },
      { titulo: 'Dia 6-8: cafeína', texto: 'Nada de cafeína depois de 8 horas antes de dormir. Teste reduzir a dose pela metade.', acao: 'Nutrição' },
      { titulo: 'Dia 9-11: ambiente', texto: 'Quarto escuro, silencioso e fresco (18-21 °C). Colchão e travesseiro adequados.', acao: 'Hábito' },
      { titulo: 'Dia 12-14: rotina de desaceleração', texto: '20 min de leitura, banho morno e respiração 4-6. Registre a energia ao acordar por 7 dias.', acao: 'Progresso' },
    ],
  },
  {
    id: 'comer-fora-sem-culpa',
    titulo: 'Comer fora sem sair do plano',
    descricao: 'Estratégias para restaurante, viagem, churrasco e festa sem comprometer o resultado.',
    duracaoDias: 21,
    icone: 'utensils',
    objetivos: ['emagrecimento', 'recomposicao', 'manutencao', 'hipertrofia'],
    passos: [
      { titulo: 'Regra do prato', texto: 'Metade vegetais, um quarto proteína, um quarto carboidrato. Sempre na mesma ordem: salada → proteína → carbo.', acao: 'Nutrição' },
      { titulo: 'Antes da festa', texto: 'Coma uma refeição proteica antes. Chegar com fome é o maior erro.', acao: 'Nutrição' },
      { titulo: 'Álcool com estratégia', texto: 'Escolha 1-2 doses, alterne com água e evite drinks açucarados. 7 kcal por grama de álcool.', acao: 'Nutrição' },
      { titulo: 'Dia seguinte', texto: 'Volte ao plano na refeição seguinte — sem jejum punitivo nem cardio extra de castigo.', acao: 'Hábito' },
      { titulo: 'Registro honesto', texto: 'Registre a refeição mesmo acima da meta. O dado verdadeiro é o que permite bons ajustes.', acao: 'Progresso' },
    ],
  },
  {
    id: 'mulheres-forca',
    titulo: 'Mulheres e treino de força',
    descricao: 'Como treinar pesado, respeitar o ciclo e conquistar resultados consistentes.',
    duracaoDias: 28,
    icone: 'heart',
    objetivos: ['hipertrofia', 'recomposicao', 'emagrecimento', 'saude'],
    passos: [
      { titulo: 'Semana 1: aprender a treinar pesado', texto: 'Cargas de 6-10 repetições com técnica. "Ficar grande" não acontece por acidente.', acao: 'Treino' },
      { titulo: 'Semana 2: glúteos e posterior', texto: '2-3 sessões com foco em glúteo médio, posterior e unilateralidade.', acao: 'Treino' },
      { titulo: 'Semana 3: ciclo e desempenho', texto: 'Registre energia por fase do ciclo. Na fase lútea, se necessário, reduza carga 5-10%.', acao: 'Progresso' },
      { titulo: 'Semana 4: proteína e ferro', texto: 'Proteína 1,8-2,2 g/kg e atenção ao ferro (ferritina) em dietas com pouca carne vermelha.', acao: 'Nutrição' },
    ],
  },
];

export function trilhaPorId(id: string): Trilha | undefined {
  return TRILHAS.find((t) => t.id === id);
}
