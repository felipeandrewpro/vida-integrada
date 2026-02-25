export type TipoSessaoBemEstar = 'Meditacao' | 'HIIT';

export interface FluxoCriacaoMetaInput {
  userId: string;
  categoria: string;
  valorAlvo: number;
  dataInicio: Date;
  dataFim: Date;
}

export function avaliarProgressoMeta(valorAtual: number, valorAlvo: number) {
  const progresso = Math.min(100, Math.round((valorAtual / valorAlvo) * 100));
  const atingiuMarco = progresso >= 100;

  return { progresso, atingiuMarco };
}

export function normalizarPayloadIoT(payload: {
  heartRate?: number;
  steps?: number;
  sleepMinutes?: number;
}) {
  return {
    heart_rate: payload.heartRate ?? 0,
    passos: payload.steps ?? 0,
    sono: payload.sleepMinutes ?? 0,
    timestamp: new Date().toISOString()
  };
}

export const IOT_SYNC_INTERVAL_MS = 15 * 60 * 1000;
