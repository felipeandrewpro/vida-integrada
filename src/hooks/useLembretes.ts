import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { hoje } from '@/lib/estatisticas';

const CHAVE_TREINO = 'vida-integrada-lembrete-treino';
const CHAVE_AGUA = 'vida-integrada-lembrete-agua';
const CHAVE_REFEICAO = 'vida-integrada-lembrete-refeicao';

/** Janela em que o lembrete de treino dispara, conforme o período escolhido. */
const JANELAS_TREINO: Record<string, { inicio: number; fim: number; texto: string }> = {
  manha: { inicio: 6, fim: 11, texto: 'Bom dia! Seu treino da manhã está esperando.' },
  tarde: { inicio: 12, fim: 17, texto: 'Boa tarde! Bora treinar antes que o dia acabe.' },
  noite: { inicio: 18, fim: 22, texto: 'Boa noite! Seu treino está pronto.' },
};

function jaEnviouHoje(chave: string): boolean {
  try {
    return localStorage.getItem(chave) === hoje();
  } catch {
    return true;
  }
}

function marcarEnvio(chave: string) {
  try {
    localStorage.setItem(chave, hoje());
  } catch {
    /* modo privado: apenas não persiste */
  }
}

function notificar(titulo: string, corpo: string) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    new Notification(titulo, { body: corpo, icon: '/icons/icon-192.png', tag: titulo });
  } catch {
    /* navegador sem suporte a notificação */
  }
}

/**
 * Lembretes locais (sem servidor): disparam enquanto o app está aberto ou
 * instalado como PWA, no máximo uma vez por dia para cada tipo de aviso.
 */
export function useLembretes() {
  const preferencias = useAppStore((s) => s.preferencias);
  const perfil = useAppStore((s) => s.perfil);
  const metas = useAppStore((s) => s.metas);
  const sessoes = useAppStore((s) => s.sessoes);
  const hidratacao = useAppStore((s) => s.hidratacao);
  const registrosAlimentares = useAppStore((s) => s.registrosAlimentares);

  useEffect(() => {
    if (!perfil) return;
    const ativos = preferencias.notificacoesTreino || preferencias.notificacoesAgua || preferencias.notificacoesRefeicao;
    if (!ativos) return;

    const verificar = () => {
      const agora = new Date();
      const hora = agora.getHours();
      const dia = hoje();

      if (preferencias.notificacoesTreino) {
        const janela = JANELAS_TREINO[perfil.horarioTreino] ?? JANELAS_TREINO.noite;
        const treinouHoje = sessoes.some((s) => s.concluida && s.data === dia);
        if (hora >= janela.inicio && hora <= janela.fim && !treinouHoje && !jaEnviouHoje(CHAVE_TREINO)) {
          const proximo = useAppStore.getState().plano?.dias[0];
          notificar(janela.texto, proximo ? `${proximo.nome} — ${proximo.exercicios.length} exercícios, ~${proximo.duracaoEstimadaMin} min.` : 'Abra o app para ver o treino do dia.');
          marcarEnvio(CHAVE_TREINO);
        }
      }

      if (preferencias.notificacoesAgua && metas) {
        const aguaHoje = hidratacao.find((h) => h.data === dia)?.ml ?? 0;
        if (hora >= 14 && aguaHoje < metas.aguaMl * 0.5 && !jaEnviouHoje(CHAVE_AGUA)) {
          notificar(
            'Hora de beber água',
            `Você bebeu ${(aguaHoje / 1000).toFixed(1).replace('.', ',')} L de ${(metas.aguaMl / 1000).toFixed(1).replace('.', ',')} L. Beba 500 ml agora.`,
          );
          marcarEnvio(CHAVE_AGUA);
        }
      }

      if (preferencias.notificacoesRefeicao && metas) {
        const refeicoesHoje = new Set(registrosAlimentares.filter((r) => r.data === dia).map((r) => r.refeicao));
        const proxima = metas.distribuicao.find((d) => {
          const [h] = d.horario.split(':').map(Number);
          return h <= hora && !refeicoesHoje.has(d.nome);
        });
        if (proxima && hora - Number(proxima.horario.split(':')[0]) >= 1 && !jaEnviouHoje(CHAVE_REFEICAO)) {
          notificar(
            'Refeição pendente',
            `${proxima.nome} (${proxima.calorias} kcal · ${proxima.proteinaG} g de proteína) ainda não foi registrada.`,
          );
          marcarEnvio(CHAVE_REFEICAO);
        }
      }
    };

    verificar();
    if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') return;
    const intervalo = setInterval(verificar, 5 * 60 * 1000);
    return () => clearInterval(intervalo);
  }, [preferencias, perfil, metas, sessoes, hidratacao, registrosAlimentares]);
}
