import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarPlus,
  ChevronRight,
  Clock,
  Dumbbell,
  HeartPulse,
  History,
  Info,
  Layers,
  Play,
  RefreshCw,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { Botao, Card, Etiqueta, Modal, Estatistica, TituloSecao, formatarNumero, juntarClasses } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { EXERCICIOS_POR_ID, NOMES_GRUPOS } from '@/lib/exercicios';
import { volumeSemanalPorGrupo } from '@/lib/motorTreinos';
import { formatarDataBR, recordesPessoais } from '@/lib/estatisticas';
import { volumeAlvoPorGrupo } from '@/lib/calculadoras';
import type { DiaTreino } from '@/types';
import { cargaParaEntrada, rotuloPeso } from '@/lib/unidades';

export default function Treinos() {
  const navegar = useNavigate();
  const unidades = useAppStore((s) => s.preferencias.unidades);
  const rotuloCarga = rotuloPeso(unidades);
  const plano = useAppStore((s) => s.plano);
  const perfil = useAppStore((s) => s.perfil);
  const metas = useAppStore((s) => s.metas);
  const sessoes = useAppStore((s) => s.sessoes);
  const gerarProximoPlano = useAppStore((s) => s.gerarProximoPlano);
  const [detalhe, setDetalhe] = useState<DiaTreino | null>(null);

  if (!plano || !perfil) {
    return (
      <Card>
        <p className="text-sm texto-suave">Nenhum plano ativo. Refazer o perfil cria um plano novo automaticamente.</p>
      </Card>
    );
  }

  const concluidas = sessoes.filter((s) => s.concluida);
  const ultimaPorDia = new Map<string, string>();
  for (const s of concluidas) {
    const atual = ultimaPorDia.get(s.diaTreinoId);
    if (!atual || s.data > atual) ultimaPorDia.set(s.diaTreinoId, s.data);
  }
  const volumePlano = volumeSemanalPorGrupo(plano);
  const recordes = recordesPessoais(sessoes);
  const sessoesSemana = concluidas.filter((s) => s.semana === plano.semana);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Seus treinos</h1>
          <p className="mt-0.5 text-xs texto-suave">
            {plano.titulo} · {plano.dias.length} sessões · {formatarNumero(plano.dias.reduce((a, d) => a + d.volumeTotalSeries, 0))} séries na semana
          </p>
        </div>
        <div className="flex gap-2">
          <Botao variante="neutro" tamanho="sm" onClick={() => gerarProximoPlano()} icone={<RefreshCw size={14} />}>
            Gerar próxima semana
          </Botao>
        </div>
      </div>

      {plano.deload ? (
        <Card destaque className="flex items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 place-items-center rounded-2xl bg-amber-500/15 text-amber-200">
            <Info size={16} />
          </span>
          <div>
            <p className="text-sm font-semibold">Semana de deload programada</p>
            <p className="mt-0.5 text-[11px] texto-suave">
              Volume reduzido em ~45% e cargas 10-15% mais leves. Não é semana perdida: é o que permite continuar progredindo nas próximas três.
            </p>
          </div>
        </Card>
      ) : null}

      {/* Ajustes do plano */}
      {plano.ajustes.length ? (
        <Card className="space-y-2">
          <p className="text-[11px] font-semibold uppercase texto-fraco">Ajustes aplicados pelo plano</p>
          <ul className="space-y-1">
            {plano.ajustes.slice(-4).map((ajuste, i) => (
              <li key={`${ajuste}-${i}`} className="flex gap-2 text-[11px] texto-suave">
                <TrendingUp size={12} className="mt-0.5 shrink-0 text-brand-300" />
                {ajuste}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {/* Dias do plano */}
      <div className="grid gap-3">
        {plano.dias.map((dia, indice) => {
          const ultima = ultimaPorDia.get(dia.id);
          const feitaEstaSemana = sessoesSemana.some((s) => s.diaTreinoId === dia.id);
          return (
            <Card key={dia.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={juntarClasses('grid h-7 w-7 place-items-center rounded-xl text-xs font-bold', feitaEstaSemana ? 'bg-brand-500/20 text-brand-200' : 'superficie-forte texto-suave')}>
                      {indice + 1}
                    </span>
                    <p className="truncate text-sm font-bold">{dia.nome}</p>
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] texto-suave">
                    <span className="inline-flex items-center gap-1">
                      <Layers size={12} /> {dia.exercicios.length} exercícios · {dia.volumeTotalSeries} séries
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> ~{dia.duracaoEstimadaMin} min
                    </span>
                    {ultima ? <span className="inline-flex items-center gap-1"><History size={12} /> último em {formatarDataBR(ultima)}</span> : null}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {feitaEstaSemana ? <Etiqueta cor="brand">Feito esta semana</Etiqueta> : <Etiqueta cor="neutro">Pendente</Etiqueta>}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {dia.exercicios.slice(0, 3).map((ex) => (
                  <span key={ex.exercicioId} className="rounded-full superficie px-2.5 py-1 text-[11px] texto-suave">
                    {ex.nome} · {ex.series}×{ex.repsMin}-{ex.repsMax}
                  </span>
                ))}
                {dia.exercicios.length > 3 ? (
                  <button type="button" onClick={() => setDetalhe(dia)} className="rounded-full superficie px-2.5 py-1 text-[11px] font-semibold text-brand-300">
                    +{dia.exercicios.length - 3} ver todos
                  </button>
                ) : null}
              </div>

              <div className="flex gap-2">
                <Botao className="flex-1" onClick={() => navegar(`/treino/${dia.id}`)} icone={<Play size={15} />}>
                  Iniciar treino
                </Botao>
                <Botao variante="neutro" onClick={() => setDetalhe(dia)} icone={<Info size={15} />}>
                  Detalhes
                </Botao>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Cardio */}
      <div>
        <TituloSecao icone={<HeartPulse size={14} />}>Cardio prescrito para o seu objetivo</TituloSecao>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {plano.cardio.map((cardio) => (
            <Card key={`${cardio.tipo}-${cardio.descricao}`} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Etiqueta cor={cardio.tipo === 'HIIT' ? 'ambar' : cardio.tipo === 'passos' ? 'azul' : 'brand'}>{cardio.tipo}</Etiqueta>
                <span className="text-[11px] texto-fraco">
                  {cardio.frequenciaSemanal}×/semana {cardio.duracaoMin ? `· ${cardio.duracaoMin} min` : ''}
                </span>
              </div>
              <p className="text-sm font-medium leading-snug">{cardio.descricao}</p>
              <p className="text-[11px] texto-suave">{cardio.intensidade}{cardio.fcAlvo ? ` · ${cardio.fcAlvo}` : ''}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Volume por grupo vs alvo */}
      <div>
        <TituloSecao icone={<Activity size={14} />} acao={<span className="text-[11px] texto-fraco">{perfil.experiencia} · {perfil.objetivo}</span>}>
          Volume semanal por grupo muscular
        </TituloSecao>
        <Card className="space-y-2.5">
          {Object.entries(volumePlano)
            .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
            .slice(0, 9)
            .map(([grupo, series]) => {
              const alvo = volumeAlvoPorGrupo({ experiencia: perfil.experiencia, objetivo: perfil.objetivo, grupo: grupo as never });
              const pct = Math.min(140, ((series ?? 0) / alvo.ideal) * 100);
              return (
                <div key={grupo}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-medium texto-suave">{NOMES_GRUPOS[grupo] ?? grupo}</span>
                    <span className="numero texto-fraco">
                      {Math.round(series ?? 0)} séries · alvo {alvo.min}-{alvo.max}
                    </span>
                  </div>
                  <div className="relative h-2 overflow-hidden rounded-full bg-[var(--superficie-forte)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        background: pct > 115 ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : 'linear-gradient(90deg,#12d486,#27d986)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
        </Card>
      </div>

      {/* Recordes */}
      <div>
        <TituloSecao icone={<TrendingUp size={14} />}>Recordes pessoais</TituloSecao>
        <Card className="divide-y" style={{ borderColor: 'var(--borda)' }}>
          {Object.values(recordes).length === 0 ? (
            <p className="p-3 text-xs texto-suave">
              Registre suas séries para o app calcular 1RM estimado e acompanhar recordes. Comece pelo treino de hoje.
            </p>
          ) : (
            Object.values(recordes)
              .sort((a, b) => b.umRmEstimado - a.umRmEstimado)
              .slice(0, 6)
              .map((recorde) => (
                <div key={recorde.exercicioId} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{recorde.nome}</p>
                    <p className="text-[11px] texto-fraco">
                      {recorde.cargaKg} kg × {recorde.reps} reps · {formatarDataBR(recorde.data)}
                    </p>
                  </div>
                  <EtatiquetaRm umRm={recorde.umRmEstimado} />
                </div>
              ))
          )}
        </Card>
      </div>

      {/* Histórico */}
      <div>
        <TituloSecao icone={<History size={14} />}>Histórico de sessões</TituloSecao>
        <Card className="space-y-2">
          {concluidas.length === 0 ? (
            <p className="text-xs texto-suave">Nenhuma sessão registrada ainda. Seu histórico aparece aqui com volume, duração e esforço.</p>
          ) : (
            [...concluidas]
              .sort((a, b) => b.data.localeCompare(a.data))
              .slice(0, 8)
              .map((sessao) => (
                <div key={sessao.id} className="flex items-center gap-3 rounded-2xl superficie px-3 py-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-brand-500/15 text-brand-200">
                    <Dumbbell size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{sessao.nomeDia}</p>
                    <p className="text-[11px] texto-fraco">
                      {formatarDataBR(sessao.data)} · {formatarNumero(sessao.volumeTotalKg)} kg · {sessao.seriesConcluidas} séries · {sessao.duracaoMin} min
                      {sessao.esforcoPercebido ? ` · esforço ${sessao.esforcoPercebido}/10` : ''}
                    </p>
                  </div>
                  <ChevronRight size={16} className="texto-fraco" />
                </div>
              ))
          )}
        </Card>
      </div>

      {metas ? (
        <Card className="flex items-start gap-3">
          <Timer size={16} className="mt-0.5 shrink-0 text-brand-300" />
          <p className="text-[11px] texto-suave">
            Dica do plano: sua meta calórica hoje é {metas.calorias} kcal com {metas.proteinaG} g de proteína. Treinos mais longos que 75 min pedem
            carboidrato extra — ajuste a refeição pré-treino para 1h30 antes da sessão.
          </p>
        </Card>
      ) : null}

      <Modal aberto={!!detalhe} onFechar={() => setDetalhe(null)} titulo={detalhe?.nome ?? ''}>
        {detalhe ? (
          <div className="space-y-4">
            <p className="text-xs texto-suave">
              Foco: {detalhe.foco.map((f) => NOMES_GRUPOS[f] ?? f).join(' · ')} · {detalhe.volumeTotalSeries} séries · ~{detalhe.duracaoEstimadaMin} min
            </p>
            <div className="space-y-2">
              {detalhe.exercicios.map((ex) => {
                const original = EXERCICIOS_POR_ID[ex.exercicioId];
                return (
                  <div key={ex.exercicioId} className="rounded-2xl superficie p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{ex.nome}</p>
                        <p className="text-[11px] texto-suave">
                          {ex.series} × {ex.repsMin}-{ex.repsMax} reps · RIR {ex.rir} · descanso {ex.descansoSeg}s
                          {ex.cargaSugeridaKg ? ` · ~${cargaParaEntrada(ex.cargaSugeridaKg, unidades)} ${rotuloCarga}` : ''}
                        </p>
                      </div>
                      <Etiqueta cor="neutro">{NOMES_GRUPOS[ex.grupoPrimario] ?? ex.grupoPrimario}</Etiqueta>
                    </div>
                    {original ? (
                      <ul className="mt-2 space-y-1 text-[11px] texto-suave">
                        {original.instrucoes.slice(0, 2).map((passo) => (
                          <li key={passo} className="flex gap-2">
                            <span className="text-brand-300">•</span>
                            {passo}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {ex.tecnica ? <p className="mt-2 text-[11px] text-brand-300">{ex.tecnica}</p> : null}
                  </div>
                );
              })}
            </div>
            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              <p className="mb-1 font-semibold texto-suave">Aquecimento</p>
              <ul className="space-y-1">
                {detalhe.aquecimento.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <Botao className="w-full" onClick={() => { setDetalhe(null); navegar(`/treino/${detalhe.id}`); }} icone={<Play size={15} />}>
              Iniciar este treino
            </Botao>
          </div>
        ) : null}
      </Modal>

      <Card className="flex items-center gap-3">
        <CalendarPlus size={16} className="shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          Quer mudar dias, equipamentos ou objetivo? Vá em <strong>Ajustes</strong> — o plano é regenerado automaticamente com as novas informações.
        </p>
        <Botao variante="fantasma" tamanho="sm" onClick={() => navegar('/config')}>
          Ajustar
        </Botao>
      </Card>
    </div>
  );
}

function EtatiquetaRm({ umRm }: { umRm: number }) {
  return <Etiqueta cor="azul">1RM ~{umRm} kg</Etiqueta>;
}
