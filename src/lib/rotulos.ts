import type { GrupoMuscular, NivelAtividade, NivelExperiencia, Objetivo, PadraoAlimentar, PerfilEquipamento, Sexo } from '@/types';

export const ROTULOS_OBJETIVO: Record<Objetivo, { nome: string; curto: string; descricao: string }> = {
  emagrecimento: { nome: 'Emagrecimento', curto: 'Emagrecer', descricao: 'Déficit calórico com volume alto e proteína alta para perder gordura preservando músculo.' },
  hipertrofia: { nome: 'Hipertrofia', curto: 'Ganhar massa', descricao: 'Superávit controlado, volume 10-20 séries por grupo e foco em sobrecarga progressiva.' },
  recomposicao: { nome: 'Recomposição', curto: 'Recompor', descricao: 'Calorias próximas da manutenção, proteína muito alta e treino de força consistente.' },
  manutencao: { nome: 'Manutenção', curto: 'Manter', descricao: 'Manter o peso melhorando força, condicionamento e hábitos.' },
  saude: { nome: 'Saúde', curto: 'Saúde', descricao: 'Musculação + cardio segundo a recomendação da OMS, com foco em constância.' },
  performance: { nome: 'Performance', curto: 'Performance', descricao: 'Treino de força com trabalho complementar de potência e condicionamento.' },
};

export const ROTULOS_EXPERIENCIA: Record<NivelExperiencia, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export const ROTULOS_ATIVIDADE: Record<NivelAtividade, string> = {
  sedentario: 'Sedentário',
  leve: 'Levemente ativo',
  moderado: 'Moderadamente ativo',
  intenso: 'Muito ativo',
  atleta: 'Atleta / trabalho físico',
};

export const ROTULOS_PADRAO: Record<PadraoAlimentar, string> = {
  onivoro: 'Onívoro',
  pescetariano: 'Pescetariano',
  vegetariano: 'Vegetariano',
  vegano: 'Vegano',
};

export const ROTULOS_SEXO: Record<Sexo, string> = { feminino: 'Feminino', masculino: 'Masculino' };

export const OBJETIVOS_SEMANA_LABEL: { objetivo: Objetivo; nome: string; regra: string }[] = [
  { objetivo: 'emagrecimento', nome: 'Emagrecimento', regra: 'perder de 0,3% a 1% do peso por semana; abaixo disso, aumente o gasto ou corte 100-120 kcal.' },
  { objetivo: 'hipertrofia', nome: 'Hipertrofia', regra: 'ganhar de 0,1% a 0,5% do peso por semana; acima disso, reduza o superávit.' },
  { objetivo: 'recomposicao', nome: 'Recomposição', regra: 'peso quase estável com cintura diminuindo e cargas subindo.' },
  { objetivo: 'manutencao', nome: 'Manutenção', regra: 'peso estável (±0,2%) com progressão de carga e melhora de condicionamento.' },
  { objetivo: 'saude', nome: 'Saúde', regra: 'consistência de 150 min de cardio + 2 sessões de força por semana.' },
  { objetivo: 'performance', nome: 'Performance', regra: 'melhora de desempenho com peso controlado.' },
];

export const GRUPOS_MUSCULARES_ORDENADOS: GrupoMuscular[] = [
  'peito',
  'costas',
  'ombros',
  'biceps',
  'triceps',
  'quadriceps',
  'posterior',
  'gluteos',
  'panturrilha',
  'core',
  'antebraco',
  'trapezio',
];

export function rotuloEquipamento(perfil: PerfilEquipamento): string {
  const mapa: Record<PerfilEquipamento, string> = {
    academia_completa: 'Academia completa',
    academia_basica: 'Academia básica',
    casa_halteres: 'Casa com halteres',
    casa_bandas: 'Casa com elásticos',
    peso_corporal: 'Peso corporal',
  };
  return mapa[perfil];
}
