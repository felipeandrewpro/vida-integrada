import type { EstadoApp } from '@/types';

export const VERSAO_ESTADO = 1;

export function criarEstadoInicial(): EstadoApp {
  return {
    versao: VERSAO_ESTADO,
    perfil: null,
    metas: null,
    plano: null,
    historicoPlanos: [],
    sessoes: [],
    registrosAlimentares: [],
    registrosPeso: [],
    medidas: [],
    fotos: [],
    hidratacao: [],
    checkins: [],
    revisoes: [],
    conquistas: [],
    dicasFavoritas: [],
    dicasLidas: [],
    trilhasConcluidas: [],
    xp: 0,
    preferencias: {
      tema: 'escuro',
      unidades: 'metrico',
      notificacoesTreino: true,
      notificacoesAgua: false,
      notificacoesRefeicao: false,
      revisaoSemanalDia: 1,
      honrarRestricoes: true,
    },
    onboardingConcluido: false,
    ultimaRevisaoSemanal: null,
    ultimaRevisaoMensal: null,
    criadoEm: new Date().toISOString(),
  };
}

export interface DadosExportados {
  app: 'vida-integrada';
  versao: number;
  exportadoEm: string;
  estado: EstadoApp;
}

export function exportarEstado(estado: EstadoApp): string {
  const payload: DadosExportados = {
    app: 'vida-integrada',
    versao: VERSAO_ESTADO,
    exportadoEm: new Date().toISOString(),
    estado,
  };
  return JSON.stringify(payload, null, 2);
}

export function validarImportacao(texto: string): { ok: true; estado: EstadoApp } | { ok: false; erro: string } {
  try {
    const dados = JSON.parse(texto) as Partial<DadosExportados>;
    if (dados.app !== 'vida-integrada' || !dados.estado) {
      return { ok: false, erro: 'Arquivo não é um backup do Vida Integrada.' };
    }
    const estado = dados.estado;
    if (!('sessoes' in estado) || !('perfil' in estado)) {
      return { ok: false, erro: 'Backup incompleto: faltam dados essenciais.' };
    }
    return { ok: true, estado: { ...criarEstadoInicial(), ...estado } };
  } catch (erro) {
    return { ok: false, erro: `Não foi possível ler o arquivo: ${(erro as Error).message}` };
  }
}

/** Migração entre versões de estado. */
export function migrarEstado(estadoPersistido: unknown, versaoPersistida: number): EstadoApp {
  const base = criarEstadoInicial();
  const estado = { ...base, ...(estadoPersistido as Partial<EstadoApp>) } as EstadoApp;
  if (versaoPersistida < 1) {
    estado.preferencias = { ...base.preferencias, ...(estado.preferencias ?? {}) };
  }
  estado.versao = VERSAO_ESTADO;
  return estado;
}

/** Tamanho aproximado dos dados salvos (para mostrar no app). */
export function tamanhoDosDados(estado: EstadoApp): string {
  const bytes = new Blob([JSON.stringify(estado)]).size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}
