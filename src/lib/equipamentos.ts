import type { EquipamentoId, PerfilEquipamento } from '@/types';

/** Equipamentos disponíveis em cada perfil de treino. */
export const EQUIPAMENTOS_POR_PERFIL: Record<PerfilEquipamento, EquipamentoId[]> = {
  academia_completa: [
    'barra', 'anilha', 'halter', 'maquina', 'cabo', 'smith', 'kettlebell', 'elastico', 'barra_fixa',
    'paralelas', 'banco', 'bola_suica', 'ab_wheel', 'colchonete', 'pura_carga_corporal',
    'esteira', 'bicicleta', 'escada', 'remo', 'eliptico', 'pular_corda',
  ],
  academia_basica: [
    'barra', 'anilha', 'halter', 'maquina', 'cabo', 'banco', 'barra_fixa', 'colchonete',
    'pura_carga_corporal', 'esteira', 'bicicleta', 'pular_corda',
  ],
  casa_halteres: ['halter', 'banco', 'elastico', 'colchonete', 'pura_carga_corporal', 'barra_fixa', 'pular_corda'],
  casa_bandas: ['elastico', 'colchonete', 'pura_carga_corporal', 'pular_corda', 'halter'],
  peso_corporal: ['pura_carga_corporal', 'colchonete', 'barra_fixa', 'pular_corda'],
};

export const ROTULOS_EQUIPAMENTO: Record<PerfilEquipamento, { nome: string; descricao: string; exemplos: string }> = {
  academia_completa: {
    nome: 'Academia completa',
    descricao: 'Máquinas, cabos, barras, halteres, kettlebells e cardio.',
    exemplos: 'Smart Fit, academia de bairro com peso livre, box de crossfit',
  },
  academia_basica: {
    nome: 'Academia básica',
    descricao: 'Pesos livres, máquinas principais e cabos.',
    exemplos: 'Academia de condomínio ou prédio',
  },
  casa_halteres: {
    nome: 'Casa com halteres',
    descricao: 'Halteres ajustáveis, banco e elásticos.',
    exemplos: 'Kit halteres + banco reajustável em casa',
  },
  casa_bandas: {
    nome: 'Casa com elásticos',
    descricao: 'Faixas elásticas, peso corporal e acessórios leves.',
    exemplos: 'Faixas de resistência + colchonete',
  },
  peso_corporal: {
    nome: 'Só o peso do corpo',
    descricao: 'Calistenia e variações com o próprio peso.',
    exemplos: 'Treino em casa, parque ou hotel',
  },
};

export const ROTULOS_EQUIPAMENTO_ITEM: Record<EquipamentoId, string> = {
  barra: 'Barra olímpica',
  anilha: 'Anilhas',
  halter: 'Halteres',
  maquina: 'Máquinas',
  cabo: 'Polias / cabos',
  smith: 'Smith machine',
  kettlebell: 'Kettlebell',
  elastico: 'Elásticos',
  barra_fixa: 'Barra fixa',
  paralelas: 'Paralelas',
  banco: 'Banco / banco inclinado',
  bola_suica: 'Bola suíça',
  ab_wheel: 'Roda abdominal',
  colchonete: 'Colchonete',
  pura_carga_corporal: 'Peso corporal',
  esteira: 'Esteira',
  bicicleta: 'Bicicleta ergométrica',
  escada: 'Simulador de escada',
  remo: 'Remo ergômetro',
  eliptico: 'Elíptico',
  pular_corda: 'Corda de pular',
};
