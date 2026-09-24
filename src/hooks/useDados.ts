import { useMemo } from 'react';
import { ALIMENTOS_POR_ID } from '@/lib/alimentos';
import { gerarInsights } from '@/lib/coach';
import { aderenciaTreino, hoje, resumoSemana } from '@/lib/estatisticas';
import { gerarPlanoAlimentar } from '@/lib/motorNutricional';
import { useAppStore, selecionarNivel } from '@/store/useAppStore';

/** Dados derivados usados em várias telas (evita recomputar espalhado). */
export function useDados() {
  const estado = useAppStore();

  return useMemo(() => {
    const { metas, perfil, plano, sessoes, registrosAlimentares, hidratacao, registrosPeso } = estado;
    const diaHoje = hoje();

    const resumo = perfil && metas
      ? resumoSemana({
          sessoes,
          registros: registrosAlimentares,
          pesos: registrosPeso,
          hidratacao,
          perfil,
          metasKcal: metas.calorias,
          metasProteina: metas.proteinaG,
        })
      : null;

    const registrosHoje = registrosAlimentares.filter((r) => r.data === diaHoje);
    const consumidoHoje = registrosHoje.reduce(
      (acc, r) => ({
        kcal: acc.kcal + r.kcal,
        proteina: acc.proteina + r.proteina,
        carbo: acc.carbo + r.carbo,
        gordura: acc.gordura + r.gordura,
        fibra: acc.fibra + r.fibra,
      }),
      { kcal: 0, proteina: 0, carbo: 0, gordura: 0, fibra: 0 },
    );

    const planoAlimentar = perfil && metas ? gerarPlanoAlimentar(perfil, metas, 7) : [];
    const diaDoPlano = planoAlimentar[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1] ?? planoAlimentar[0];
    const aguaHoje = hidratacao.find((h) => h.data === diaHoje)?.ml ?? 0;
    const insights = gerarInsights(estado, plano, metas);
    const aderencia = perfil ? aderenciaTreino(sessoes, perfil, 28) : 0;
    const itensDeHoje = registrosHoje.map((r) => ({
      ...r,
      alimento: ALIMENTOS_POR_ID[r.alimentoId],
    }));

    return {
      estado,
      perfil,
      metas,
      plano,
      planoAlimentar,
      diaDoPlano,
      resumo,
      consumidoHoje,
      registrosHoje,
      itensDeHoje,
      aguaHoje,
      insights,
      aderencia,
      nivel: selecionarNivel(estado),
      proximoDiaTreino: plano ? proximoDia(plano.dias.map((d) => d.id), sessoes.map((s) => s.diaTreinoId)) : null,
    };
  }, [estado]);
}

/** Alterna os dias do plano conforme o histórico: prioriza dias nunca feitos. */
function proximoDia(ids: string[], feitos: string[]): string | null {
  if (!ids.length) return null;
  const prioridade = ids.find((id) => !feitos.includes(id));
  if (prioridade) return prioridade;
  // Se todos já foram feitos, retoma o menos recente.
  return ids.reduce((melhor, id) => (feitos.filter((f) => f === id).length < feitos.filter((f) => f === melhor).length ? id : melhor), ids[0]);
}

export function useTemaAplicado() {
  const preferencias = useAppStore((s) => s.preferencias);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.tema = preferencias.tema;
  }
  return preferencias.tema;
}
