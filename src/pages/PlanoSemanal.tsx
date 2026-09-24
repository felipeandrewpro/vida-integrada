import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarRange, ChevronDown, Download, History, Info, Layers, Play, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import { Botao, Card, Etiqueta, Segmentado, TituloSecao, formatarNumero, juntarClasses } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { NOMES_GRUPOS } from '@/lib/exercicios';
import { ondulacaoSemana, volumeSemanalPorGrupo } from '@/lib/motorTreinos';
import { formatarDataBR, inicioDaSemana } from '@/lib/estatisticas';
import type { PlanoSemanal } from '@/types';
import { cargaParaEntrada, rotuloPeso } from '@/lib/unidades';
import { divisaoSugerida } from '@/lib/calculadoras';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

export default function PlanoSemanal() {
  const navegar = useNavigate();
  const plano = useAppStore((s) => s.plano);
  const perfil = useAppStore((s) => s.perfil);
  const sessoes = useAppStore((s) => s.sessoes);
  const historicoPlanos = useAppStore((s) => s.historicoPlanos);
  const gerarProximoPlano = useAppStore((s) => s.gerarProximoPlano);
  const [aba, setAba] = useState<'semana' | 'periodizacao' | 'historico'>('semana');
  const [verHistorico, setVerHistorico] = useState<string | null>(null);
  const unidades = useAppStore((s) => s.preferencias.unidades);
  const rotuloCarga = rotuloPeso(unidades);

  const volume = useMemo(() => (plano ? volumeSemanalPorGrupo(plano) : {}), [plano]);

  if (!plano || !perfil) {
    return (
      <Card>
        <p className="text-sm texto-suave">Nenhum plano ativo.</p>
      </Card>
    );
  }

  const inicio = inicioDaSemana();
  const diasDatas = DIAS_SEMANA.map((nome, i) => {
    const d = new Date(inicio);
    d.setDate(d.getDate() + i);
    return { nome, data: d.toISOString().slice(0, 10), passado: d.getTime() < Date.now() };
  });
  const treinosFeitos = sessoes.filter((s) => s.concluida && s.data >= inicio.toISOString().slice(0, 10)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Plano semanal</h1>
          <p className="mt-0.5 text-xs texto-suave">
            {plano.titulo} · {divisaoSugerida(perfil.diasPorSemana, perfil.objetivo, perfil.experiencia)} · iniciada em {formatarDataBR(inicio)}
          </p>
        </div>
        <div className="flex gap-2">
          <Botao tamanho="sm" variante="neutro" onClick={() => gerarProximoPlano()} icone={<RefreshCw size={14} />}>
            Próxima semana
          </Botao>
          <Botao tamanho="sm" variante="neutro" onClick={() => gerarProximoPlano({ reiniciar: true, ajustes: ['Novo mesociclo gerado manualmente.'] })} icone={<Sparkles size={14} />}>
            Novo mesociclo
          </Botao>
        </div>
      </div>

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'semana', nome: 'Semana atual' },
          { valor: 'periodizacao', nome: 'Periodização' },
          { valor: 'historico', nome: 'Histórico' },
        ]}
      />

      {aba === 'semana' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <Etiqueta cor={plano.deload ? 'ambar' : 'brand'}>
                <Layers size={12} /> Semana {plano.semana} · mesociclo {plano.mesociclo}
              </Etiqueta>
              <span className="text-[11px] texto-fraco">
                {treinosFeitos}/{perfil.diasPorSemana} treinos feitos nesta semana
              </span>
            </div>
            <p className="text-sm texto-suave">{plano.focoSemanal}</p>
            <div className="grid grid-cols-7 gap-1.5">
              {diasDatas.map((dia, i) => {
                const diaPlano = plano.dias[i % plano.dias.length];
                const feito = sessoes.some((s) => s.concluida && s.data === dia.data);
                return (
                  <div
                    key={dia.data}
                    className={juntarClasses(
                      'rounded-2xl p-2 text-center text-[10px]',
                      feito ? 'bg-brand-500/20 text-brand-200' : dia.passado ? 'superficie texto-fraco' : 'superficie texto-suave',
                    )}
                  >
                    <p className="font-semibold">{dia.nome.slice(0, 3)}</p>
                    <p className="mt-0.5">{dia.data.slice(8)}/{dia.data.slice(5, 7)}</p>
                    <p className="mt-1 truncate" title={diaPlano?.nome}>
                      {i < perfil.diasPorSemana ? (diaPlano?.nome.split('—')[0].trim() ?? 'Treino') : 'Descanso'}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid gap-2.5">
            {plano.dias.map((dia, i) => {
              const feito = sessoes.filter((s) => s.concluida && s.diaTreinoId === dia.id).length;
              return (
                <Card key={dia.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">
                        {DIAS_SEMANA[i % 7]} · {dia.nome}
                      </p>
                      <p className="text-[11px] texto-suave">
                        {dia.exercicios.length} exercícios · {dia.volumeTotalSeries} séries · ~{dia.duracaoEstimadaMin} min · foco{' '}
                        {dia.foco.map((f) => NOMES_GRUPOS[f] ?? f).join(', ')}
                      </p>
                    </div>
                    {feito ? <Etiqueta cor="brand">{feito}× feito</Etiqueta> : null}
                  </div>
                  <div className="grid gap-1.5">
                    {dia.exercicios.map((ex) => (
                      <div key={ex.exercicioId} className="flex items-center justify-between gap-3 rounded-xl superficie px-2.5 py-1.5 text-[11px]">
                        <span className="truncate texto-suave">{ex.nome}</span>
                        <span className="numero shrink-0 texto-fraco">
                          {ex.series}×{ex.repsMin}-{ex.repsMax} · RIR {ex.rir}
                          {ex.cargaSugeridaKg ? ` · ${cargaParaEntrada(ex.cargaSugeridaKg, unidades)} ${rotuloCarga}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Botao tamanho="sm" className="w-full" onClick={() => navegar(`/treino/${dia.id}`)} icone={<Play size={14} />}>
                    Iniciar {dia.nome.split('—')[0].trim()}
                  </Botao>
                </Card>
              );
            })}
          </div>

          <Card className="space-y-3">
            <TituloSecao icone={<Info size={14} />}>Volume semanal por grupo muscular</TituloSecao>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(volume)
                .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                .map(([grupo, series]) => (
                  <div key={grupo} className="rounded-2xl superficie p-2.5">
                    <p className="text-[11px] texto-fraco">{NOMES_GRUPOS[grupo] ?? grupo}</p>
                    <p className="numero text-sm font-bold">{Math.round(series ?? 0)} séries</p>
                  </div>
                ))}
            </div>
          </Card>

          <Card className="space-y-2">
            <TituloSecao icone={<TrendingUp size={14} />}>Observações do plano</TituloSecao>
            {plano.observacoes.map((obs) => (
              <p key={obs} className="flex gap-2 text-[11px] texto-suave">
                <span className="text-brand-300">•</span>
                {obs}
              </p>
            ))}
            {plano.ajustes.map((ajuste, i) => (
              <p key={`${ajuste}-${i}`} className="flex gap-2 text-[11px] text-brand-300">
                <Sparkles size={12} className="mt-0.5 shrink-0" />
                {ajuste}
              </p>
            ))}
          </Card>
        </div>
      ) : null}

      {aba === 'periodizacao' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <TituloSecao icone={<CalendarRange size={14} />}>Como funciona o seu mesociclo</TituloSecao>
            <p className="text-[11px] texto-suave">
              A periodização ondulatória alterna semanas de acúmulo e uma semana de deload. Assim você progride por meses sem estagnar nem acumular
              lesão por fadiga. O app aplica essa onda automaticamente a cada semana gerada.
            </p>
            <div className="grid gap-2">
              {[1, 2, 3, 4].map((semana) => {
                const onda = ondulacaoSemana(semana);
                const atual = ((plano.semana - 1) % 4) + 1 === semana;
                return (
                  <div key={semana} className={juntarClasses('rounded-2xl p-3', atual ? 'bg-brand-500/15 border border-brand-500/30' : 'superficie')}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">Semana {semana} do ciclo</p>
                      <div className="flex gap-1.5">
                        <Etiqueta cor={onda.deload ? 'ambar' : 'neutro'}>carga {Math.round(onda.fatorCarga * 100)}%</Etiqueta>
                        <Etiqueta cor="neutro">volume {Math.round(onda.fatorSeries * 100)}%</Etiqueta>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] texto-suave">{onda.rotulo}</p>
                    {atual ? <p className="mt-1 text-[11px] font-semibold text-brand-300">← você está aqui</p> : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-2">
            <TituloSecao icone={<Info size={14} />}>Critérios de ajuste automático</TituloSecao>
            <ul className="space-y-1.5 text-[11px] texto-suave">
              <li>• Completou o topo da faixa de repetições em todas as séries com RIR dentro do alvo → <strong>+1 incremento de carga</strong> no próximo treino.</li>
              <li>• Ficou abaixo da faixa mínima de repetições → <strong>-7% de carga</strong> para voltar à faixa.</li>
              <li>• Aderência de treino ≥ 85% por uma semana → <strong>+10-15% de volume</strong> no próximo ciclo.</li>
              <li>• Percepção de esforço média ≥ 9/10 → <strong>deload</strong> antecipado.</li>
              <li>• Perda de peso acima de 1% por semana (em emagrecimento) → <strong>+150 kcal</strong> para proteger massa magra.</li>
              <li>• Peso estável por 3-4 semanas com aderência boa → <strong>-120 kcal ou +1.500 passos</strong>.</li>
            </ul>
          </Card>
        </div>
      ) : null}

      {aba === 'periodizacao' && plano ? <EscalaoPlano plano={plano} /> : null}

      {aba === 'historico' ? (
        <div className="space-y-3">
          {historicoPlanos.length <= 1 ? (
            <Card>
              <p className="text-xs texto-suave">
                O histórico guarda as últimas 24 semanas geradas. Ao concluir revisões semanais, cada nova semana fica registrada aqui com os ajustes
                aplicados.
              </p>
            </Card>
          ) : (
            [...historicoPlanos]
              .reverse()
              .map((item) => (
                <Card key={`${item.semana}-${item.geradoEm}`} className="space-y-2">
                  <button type="button" onClick={() => setVerHistorico(verHistorico === item.geradoEm ? null : item.geradoEm)} className="flex w-full items-center justify-between gap-3 text-left">
                    <span>
                      <span className="block text-sm font-semibold">
                        Semana {item.semana} · mesociclo {item.mesociclo} {item.deload ? '(deload)' : ''}
                      </span>
                      <span className="numero block text-[11px] texto-fraco">
                        {formatarNumero(item.dias.reduce((a, d) => a + d.volumeTotalSeries, 0))} séries · gerado em {formatarDataBR(item.geradoEm)}
                      </span>
                    </span>
                    <ChevronDown size={16} className={verHistorico === item.geradoEm ? 'rotate-180 transition' : 'transition'} />
                  </button>
                  {verHistorico === item.geradoEm ? (
                    <div className="space-y-2 pt-1">
                      {item.dias.map((dia) => (
                        <div key={dia.id} className="rounded-2xl superficie p-3">
                          <p className="text-xs font-semibold">{dia.nome}</p>
                          <p className="text-[11px] texto-fraco">{dia.exercicios.map((e) => e.nome).join(' · ')}</p>
                        </div>
                      ))}
                      {item.ajustes.length ? (
                        <div className="rounded-2xl superficie p-3">
                          <p className="text-[11px] font-semibold uppercase texto-fraco">Ajustes</p>
                          {item.ajustes.map((a, i) => (
                            <p key={`${a}-${i}`} className="mt-1 text-[11px] text-brand-300">
                              {a}
                            </p>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              ))
          )}
        </div>
      ) : null}

      <Card className="flex items-start gap-3">
        <Download size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          Quer levar o plano para a academia sem celular? Faça um backup em <strong>Ajustes → Exportar dados</strong> e imprima a semana atual. O app
          funciona offline.
        </p>
      </Card>

      <Card className="flex items-center gap-3">
        <History size={15} className="shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">Sessões registradas nesta semana: {treinosFeitos}</p>
      </Card>
    </div>
  );
}

function EscalaoPlano({ plano }: { plano: PlanoSemanal }) {
  return (
    <Card className="space-y-2">
      <TituloSecao icone={<Layers size={14} />}>Estrutura da semana atual</TituloSecao>
      <div className="grid gap-2">
        {plano.dias.map((dia) => (
          <div key={dia.id} className="rounded-2xl superficie p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{dia.nome}</p>
              <span className="text-[11px] texto-fraco">{dia.volumeTotalSeries} séries</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {dia.foco.map((f) => (
                <Etiqueta key={f} cor="neutro">
                  {NOMES_GRUPOS[f] ?? f}
                </Etiqueta>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
