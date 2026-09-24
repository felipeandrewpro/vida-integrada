import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleHelp,
  Clock,
  Dumbbell,
  Flame,
  Info,
  Lightbulb,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { Botao, Card, Etiqueta, Modal, Progresso, TituloSecao, formatarNumero, juntarClasses } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { EXERCICIOS_POR_ID, NOMES_GRUPOS } from '@/lib/exercicios';
import { calcularUmRm } from '@/lib/calculadoras';
import { ultimaCarga } from '@/lib/motorTreinos';
import { hoje } from '@/lib/estatisticas';
import { cargaParaEntrada, cargaParaInterno, rotuloPeso } from '@/lib/unidades';
import type { PrescricaoExercicio } from '@/types';

export default function SessaoTreino() {
  const { diaId } = useParams<{ diaId: string }>();
  const navegar = useNavigate();
  const plano = useAppStore((s) => s.plano);
  const perfil = useAppStore((s) => s.perfil);
  const sessoes = useAppStore((s) => s.sessoes);
  const sessao = useAppStore((s) => s.sessaoEmAndamento);
  const iniciarSessao = useAppStore((s) => s.iniciarSessao);
  const registrarSerie = useAppStore((s) => s.registrarSerie);
  const removerSerie = useAppStore((s) => s.removerSerie);
  const concluirSessao = useAppStore((s) => s.concluirSessao);
  const cancelarSessao = useAppStore((s) => s.cancelarSessao);
  const atualizarEsforco = useAppStore((s) => s.atualizarEsforco);
  const atualizarNotasSessao = useAppStore((s) => s.atualizarNotasSessao);

  const [descanso, setDescanso] = useState<number | null>(null);
  const [pausado, setPausado] = useState(false);
  const [cronometro, setCronometro] = useState(0);
  const [detalheExercicio, setDetalheExercicio] = useState<PrescricaoExercicio | null>(null);
  const [finalizando, setFinalizando] = useState(false);
  const [notas, setNotas] = useState('');
  const [esforco, setEsforco] = useState(7);
  const [resumo, setResumo] = useState<{ volume: number; series: number; duracao: number } | null>(null);
  const [entradas, setEntradas] = useState<Record<string, { peso: string; reps: string; rir: string }>>({});
  const inicioRef = useRef<number>(Date.now());
  const unidades = useAppStore((s) => s.preferencias.unidades);
  const rotuloCarga = rotuloPeso(unidades);

  const dia = useMemo(() => {
    if (!plano) return null;
    if (sessao && sessao.diaTreinoId) {
      const doPlano = plano.dias.find((d) => d.id === sessao.diaTreinoId);
      if (doPlano) return doPlano;
    }
    return plano.dias.find((d) => d.id === diaId) ?? plano.dias[0] ?? null;
  }, [plano, diaId, sessao]);

  // Inicia a sessão automaticamente ao entrar na rota.
  useEffect(() => {
    if (!plano) return;
    if (sessao) {
      inicioRef.current = new Date(sessao.iniciadaEm).getTime();
      return;
    }
    const alvo = plano.dias.find((d) => d.id === diaId) ?? plano.dias[0];
    if (alvo) {
      iniciarSessao(alvo.id);
      inicioRef.current = Date.now();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plano, diaId]);

  // Cronômetro total
  useEffect(() => {
    const intervalo = setInterval(() => setCronometro(Math.floor((Date.now() - inicioRef.current) / 1000)), 1000);
    return () => clearInterval(intervalo);
  }, []);

  // Cronômetro de descanso
  useEffect(() => {
    if (descanso === null || pausado) return;
    if (descanso <= 0) {
      setDescanso(null);
      return;
    }
    const t = setTimeout(() => setDescanso((d) => (d === null ? null : d - 1)), 1000);
    return () => clearTimeout(t);
  }, [descanso, pausado]);

  const registrarComSom = (exercicioId: string, serieNumero: number, descansoSeg: number) => {
    const entrada = entradas[`${exercicioId}-${serieNumero}`];
    // O valor digitado está na unidade do usuário; o app guarda sempre em kg.
    const peso = cargaParaInterno(Number(entrada?.peso ?? 0), unidades);
    const reps = Number(entrada?.reps ?? 0);
    if (!reps) return;
    registrarSerie({ exercicioId, pesoKg: peso, reps, rir: Number(entrada?.rir ?? 2), serie: serieNumero });
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const ganho = ctx.createGain();
      osc.frequency.value = 660;
      ganho.gain.value = 0.05;
      osc.connect(ganho).connect(ctx.destination);
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 120);
    } catch {
      /* som opcional */
    }
    setDescanso(descansoSeg);
    setPausado(false);
  };

  if (!plano || !perfil || !dia) {
    return (
      <Card>
        <p className="text-sm texto-suave">Plano não encontrado.</p>
        <Botao className="mt-3" variante="neutro" onClick={() => navegar('/treinos')}>
          Voltar aos treinos
        </Botao>
      </Card>
    );
  }

  const minutos = Math.floor(cronometro / 60);
  const segundos = String(cronometro % 60).padStart(2, '0');
  const totalSeriesPrescritas = dia.exercicios.reduce((a, e) => a + e.series, 0);
  const seriesFeitas = sessao?.registros.filter((r) => r.concluida && !r.aquecimento).length ?? 0;
  const volumeAtual = sessao?.volumeTotalKg ?? 0;

  const finalizar = () => {
    const resultado = concluirSessao({ duracaoMin: Math.max(1, minutos), notas, esforco });
    if (resultado) {
      setResumo({ volume: resultado.volumeTotalKg, series: resultado.seriesConcluidas, duracao: resultado.duracaoMin });
      setFinalizando(false);
    }
  };

  if (resumo) {
    return (
      <div className="space-y-4">
        <Card destaque className="space-y-3 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-brand-500/20 text-brand-200">
            <Check size={26} />
          </div>
          <h1 className="text-lg font-bold">Treino concluído!</h1>
          <p className="text-xs texto-suave">
            Volume de {formatarNumero(resumo.volume)} kg em {resumo.series} séries ({resumo.duracao} min). Cargas do próximo treino já foram recalculadas.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { rotulo: 'Volume', valor: `${formatarNumero(resumo.volume)} kg` },
              { rotulo: 'Séries', valor: String(resumo.series) },
              { rotulo: 'Duração', valor: `${resumo.duracao} min` },
            ].map((item) => (
              <div key={item.rotulo} className="rounded-2xl superficie p-3">
                <p className="text-[10px] texto-fraco uppercase">{item.rotulo}</p>
                <p className="numero text-sm font-bold">{item.valor}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-2 text-left">
            <p className="text-[11px] texto-suave">
              <strong className="text-[var(--texto)]">Agora:</strong> hidrate-se (500 ml) e faça uma refeição com 30-40 g de proteína nas próximas 2 horas.
            </p>
            <p className="text-[11px] texto-suave">
              <strong className="text-[var(--texto)]">Recuperação:</strong> se você dormiu mal, alongue-se 5 min. Dor muscular leve é esperada e não indica
              treino melhor ou pior.
            </p>
          </div>
          <div className="flex gap-2">
            <Botao className="flex-1" onClick={() => navegar('/painel')}>
              Voltar ao painel
            </Botao>
            <Botao variante="neutro" onClick={() => navegar('/progresso')} icone={<Plus size={15} />}>
              Registrar peso
            </Botao>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Cabeçalho da sessão */}
      <div className="vidro sticky top-[57px] z-20 -mx-4 flex items-center gap-3 border-b px-4 py-3 lg:top-0 lg:-mx-8 lg:px-8" style={{ borderColor: 'var(--borda)' }}>
        <button type="button" onClick={() => navegar('/treinos')} className="grid h-9 w-9 place-items-center rounded-2xl superficie" aria-label="Voltar">
          <ArrowLeft size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{dia.nome}</p>
          <p className="text-[11px] texto-fraco">
            {seriesFeitas}/{totalSeriesPrescritas} séries · {formatarNumero(volumeAtual)} kg
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="numero rounded-2xl superficie px-3 py-1.5 text-xs font-semibold">
            {minutos}:{segundos}
          </span>
          <button type="button" onClick={() => navegar('/treinos')} className="grid h-9 w-9 place-items-center rounded-2xl superficie" aria-label="Pausar sessão">
            <Pause size={15} />
          </button>
        </div>
      </div>

      <Progresso valor={seriesFeitas} max={totalSeriesPrescritas} altura={6} />

      {/* Cronômetro de descanso */}
      {descanso !== null ? (
        <Card destaque className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-500/20 text-brand-200 pulsar">
            <Timer size={20} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold">Descanso: {Math.floor(descanso / 60)}:{String(descanso % 60).padStart(2, '0')}</p>
            <p className="text-[11px] texto-suave">Respire fundo, relaxe a musculatura e prepare a próxima série.</p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setDescanso((d) => (d ?? 0) + 30)} className="rounded-xl superficie px-2 py-2 text-[11px] font-semibold">
              +30s
            </button>
            <button type="button" onClick={() => setPausado((p) => !p)} className="grid h-9 w-9 place-items-center rounded-xl superficie">
              {pausado ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button type="button" onClick={() => setDescanso(null)} className="grid h-9 w-9 place-items-center rounded-xl superficie">
              <X size={14} />
            </button>
          </div>
        </Card>
      ) : null}

      {/* Exercícios */}
      {dia.exercicios.map((exercicio, indiceExercicio) => {
        const original = EXERCICIOS_POR_ID[exercicio.exercicioId];
        const anteriores = sessoes.filter((s) => s.concluida && s.registros.some((r) => r.exercicioId === exercicio.exercicioId));
        const ultima = ultimaCarga(exercicio.exercicioId, anteriores);
        const feitas = Array.from({ length: exercicio.series }, (_, i) => i + 1).map((numero) => {
          const registro = sessao?.registros.find((r) => r.exercicioId === exercicio.exercicioId && r.serie === numero);
          return { numero, registro };
        });
        const todasFeitas = feitas.every((f) => f.registro?.concluida);
        const chave = (numero: number) => `${exercicio.exercicioId}-${numero}`;
        const entradaDe = (numero: number) =>
          entradas[chave(numero)] ?? {
            peso: String(cargaParaEntrada(exercicio.cargaSugeridaKg ?? ultima?.pesoKg ?? 0, unidades) || ''),
            reps: String(Math.round((exercicio.repsMin + exercicio.repsMax) / 2)),
            rir: String(exercicio.rir),
          };

        return (
          <Card key={`${exercicio.exercicioId}-${indiceExercicio}`} className={juntarClasses('space-y-3', todasFeitas && 'border-brand-500/30')}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg superficie-forte text-[10px] font-bold texto-suave">{indiceExercicio + 1}</span>
                  <p className="truncate text-sm font-bold">{exercicio.nome}</p>
                </div>
                <p className="mt-1 text-[11px] texto-suave">
                  {exercicio.series} × {exercicio.repsMin}-{exercicio.repsMax} · RIR {exercicio.rir} · {exercicio.descansoSeg}s descanso
                  {exercicio.observacao ? ` · ${exercicio.observacao}` : ''}
                </p>
                <p className="mt-0.5 text-[11px] texto-fraco">
                  {NOMES_GRUPOS[exercicio.grupoPrimario] ?? exercicio.grupoPrimario}
                  {exercicio.cargaSugeridaKg ? ` · sugestão ${cargaParaEntrada(exercicio.cargaSugeridaKg, unidades)} ${rotuloCarga}` : ''}
                  {ultima ? ` · último: ${ultima.pesoKg} kg × ${ultima.reps}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {todasFeitas ? <Etiqueta cor="brand">Completo</Etiqueta> : null}
                <button type="button" onClick={() => setDetalheExercicio(exercicio)} className="grid h-8 w-8 place-items-center rounded-xl superficie texto-suave" aria-label="Ver execução">
                  <CircleHelp size={15} />
                </button>
              </div>
            </div>

            {/* Séries */}
            <div className="space-y-2">
              {feitas.map(({ numero, registro }) => {
                const entrada = entradaDe(numero);
                const concluida = !!registro?.concluida;
                return (
                  <div key={numero} className={juntarClasses('flex items-center gap-2 rounded-2xl p-2', concluida ? 'bg-brand-500/10' : 'superficie')}>
                    <span className={juntarClasses('grid h-7 w-7 shrink-0 place-items-center rounded-xl text-[11px] font-bold', concluida ? 'bg-brand-500 text-black' : 'superficie-forte texto-suave')}>
                      {concluida ? <Check size={13} /> : numero}
                    </span>
                    <div className="flex flex-1 items-center gap-1.5">
                      <label className="flex-1">
                        <span className="block text-[10px] texto-fraco">Carga ({rotuloCarga})</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          step={0.5}
                          value={concluida ? cargaParaEntrada(registro?.pesoKg ?? 0, unidades) : entrada.peso}
                          onChange={(e) => setEntradas((prev) => ({ ...prev, [chave(numero)]: { ...entrada, peso: e.target.value } }))}
                          className="w-full rounded-xl superficie px-2 py-1.5 text-sm outline-none numero"
                        />
                      </label>
                      <label className="w-20">
                        <span className="block text-[10px] texto-fraco">Reps</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          value={concluida ? registro?.reps : entrada.reps}
                          onChange={(e) => setEntradas((prev) => ({ ...prev, [chave(numero)]: { ...entrada, reps: e.target.value } }))}
                          className="w-full rounded-xl superficie px-2 py-1.5 text-sm outline-none numero"
                        />
                      </label>
                      <label className="w-16">
                        <span className="block text-[10px] texto-fraco">RIR</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={5}
                          value={concluida ? registro?.rir ?? '' : entrada.rir}
                          onChange={(e) => setEntradas((prev) => ({ ...prev, [chave(numero)]: { ...entrada, rir: e.target.value } }))}
                          className="w-full rounded-xl superficie px-2 py-1.5 text-sm outline-none numero"
                        />
                      </label>
                    </div>
                    {concluida ? (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => removerSerie(exercicio.exercicioId, numero)} className="grid h-8 w-8 place-items-center rounded-xl superficie texto-fraco" aria-label="Remover série">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => registrarComSom(exercicio.exercicioId, numero, exercicio.descansoSeg)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl botao-primario"
                        aria-label={`Concluir série ${numero}`}
                      >
                        <Check size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {registroResumo(sessao?.registros ?? [], exercicio.exercicioId) ? (
              <p className="text-[11px] texto-fraco">
                {registroResumo(sessao?.registros ?? [], exercicio.exercicioId)}
                {' '}
                · 1RM estimado {cargaParaEntrada(calcularUmRm(ultima?.pesoKg ?? exercicio.cargaSugeridaKg ?? 0, ultima?.reps ?? exercicio.repsMax), unidades)} {rotuloCarga}
              </p>
            ) : null}

            {exercicio.tecnica ? (
              <p className="flex items-start gap-2 text-[11px] text-brand-300">
                <Lightbulb size={12} className="mt-0.5 shrink-0" />
                {exercicio.tecnica}
              </p>
            ) : null}
          </Card>
        );
      })}

      {/* Aquecimento / técnica */}
      <Card className="space-y-2">
        <TituloSecao icone={<Flame size={14} />}>Aquecimento e finalização</TituloSecao>
        <ul className="space-y-1 text-[11px] texto-suave">
          {dia.aquecimento.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
        {dia.alongamentos.length ? (
          <ul className="mt-2 space-y-1 text-[11px] texto-fraco">
            {dia.alongamentos.map((item) => (
              <li key={item}>↳ {item}</li>
            ))}
          </ul>
        ) : null}
        {dia.dicas.length ? (
          <ul className="mt-2 space-y-1 text-[11px] text-brand-300">
            {dia.dicas.slice(0, 3).map((item) => (
              <li key={item} className="flex gap-2">
                <Info size={12} className="mt-0.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      {/* Barra de ações fixa */}
      <div className="vidro fixed bottom-16 left-0 right-0 z-30 flex items-center gap-2 border-t px-4 py-3 lg:bottom-0 lg:left-auto lg:right-8 lg:rounded-t-2xl" style={{ borderColor: 'var(--borda)' }}>
        <div className="flex-1">
          <p className="text-[11px] texto-fraco">{seriesFeitas} de {totalSeriesPrescritas} séries concluídas</p>
          <p className="numero text-sm font-bold">{formatarNumero(volumeAtual)} kg de volume</p>
        </div>
        <Botao
          variante="neutro"
          tamanho="sm"
          onClick={() => {
            cancelarSessao();
            navegar('/treinos');
          }}
          icone={<RotateCcw size={14} />}
        >
          Descartar
        </Botao>
        <Botao onClick={() => setFinalizando(true)} icone={<Save size={15} />}>
          Finalizar
        </Botao>
      </div>

      {/* Modal de execução do exercício */}
      <Modal aberto={!!detalheExercicio} onFechar={() => setDetalheExercicio(null)} titulo={detalheExercicio?.nome ?? ''}>
        {detalheExercicio && EXERCICIOS_POR_ID[detalheExercicio.exercicioId] ? (
          <div className="space-y-3">
            {(() => {
              const original = EXERCICIOS_POR_ID[detalheExercicio.exercicioId];
              return (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    <Etiqueta cor="neutro">{NOMES_GRUPOS[original.grupoPrimario]}</Etiqueta>
                    {original.gruposSecundarios.map((g) => (
                      <Etiqueta key={g} cor="neutro">
                        {NOMES_GRUPOS[g] ?? g}
                      </Etiqueta>
                    ))}
                    <Etiqueta cor="azul">{original.composto ? 'Composto' : 'Isolamento'}</Etiqueta>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold">Como executar</p>
                    <ol className="space-y-1.5 text-[11px] texto-suave">
                      {original.instrucoes.map((passo, i) => (
                        <li key={passo} className="flex gap-2">
                          <span className="text-brand-300">{i + 1}.</span>
                          {passo}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold">Dicas</p>
                    <ul className="space-y-1 text-[11px] texto-suave">
                      {original.dicas.map((d) => (
                        <li key={d}>• {d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold">Erros comuns</p>
                    <ul className="space-y-1 text-[11px] text-amber-200">
                      {original.errosComuns.map((e) => (
                        <li key={e}>• {e}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
                    <p className="font-semibold texto-suave">Respiração</p>
                    <p className="mt-0.5">{original.respiracao}</p>
                    <p className="mt-2 font-semibold texto-suave">Variações</p>
                    <p className="mt-0.5">{original.variacoes.join(' · ')}</p>
                  </div>
                  <Botao variante="neutro" className="w-full" onClick={() => setDetalheExercicio(null)}>
                    Voltar ao treino
                  </Botao>
                </>
              );
            })()}
          </div>
        ) : null}
      </Modal>

      {/* Modal de finalização */}
      <Modal aberto={finalizando} onFechar={() => setFinalizando(false)} titulo="Fechar o treino">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { rotulo: 'Séries', valor: String(seriesFeitas) },
              { rotulo: 'Volume', valor: `${formatarNumero(volumeAtual)} kg` },
              { rotulo: 'Tempo', valor: `${minutos} min` },
            ].map((item) => (
              <div key={item.rotulo} className="rounded-2xl superficie p-3 text-center">
                <p className="text-[10px] texto-fraco uppercase">{item.rotulo}</p>
                <p className="numero text-sm font-bold">{item.valor}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold">Quão difícil foi o treino? (percepção de esforço)</p>
            <div className="flex gap-1.5">
              {[6, 7, 8, 9, 10].map((valor) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setEsforco(valor)}
                  className={juntarClasses('flex-1 rounded-2xl py-2 text-sm font-bold transition', esforco === valor ? 'botao-primario' : 'superficie texto-suave')}
                >
                  {valor}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] texto-fraco">
              {esforco <= 7 ? 'Tranquilo: dá para subir carga ou série na próxima sessão.' : esforco === 8 ? 'Moderado: mantenha o plano.' : 'Muito difícil: se isso se repetir, o app programa deload.'}
            </p>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold">Notas do treino (opcional)</span>
            <textarea
              value={notas || sessao?.notas || ''}
              onChange={(e) => {
                setNotas(e.target.value);
                atualizarNotasSessao(e.target.value);
              }}
              rows={3}
              placeholder="Ex.: ombro esquerdo incomodou no supino; aumentar 2,5 kg na remada na próxima."
              className="w-full rounded-2xl superficie p-3 text-sm outline-none"
            />
          </label>

          <div className="flex gap-2">
            <Botao variante="neutro" onClick={() => setFinalizando(false)}>
              Continuar treinando
            </Botao>
            <Botao className="flex-1" onClick={finalizar} icone={<Check size={15} />}>
              Salvar treino
            </Botao>
          </div>
          <p className="text-[11px] texto-fraco">
            Você também pode ajustar o esforço percebido durante a sessão. O app usa esse dado na revisão semanal para decidir sobre deload.
          </p>
          <div className="flex items-center gap-2 rounded-2xl superficie p-3">
            <Dumbbell size={14} className="text-brand-300" />
            <span className="flex-1 text-[11px] texto-suave">Esforço atual: {esforco}/10</span>
            <button type="button" onClick={() => setEsforco(Math.max(1, esforco - 1))} className="grid h-7 w-7 place-items-center rounded-xl superficie">
              <Minus size={13} />
            </button>
            <button type="button" onClick={() => setEsforco(Math.min(10, esforco + 1))} className="grid h-7 w-7 place-items-center rounded-xl superficie">
              <Plus size={13} />
            </button>
            <button type="button" onClick={() => atualizarEsforco(esforco)} className="grid h-7 w-7 place-items-center rounded-xl superficie" aria-label="Registrar esforço">
              <Save size={13} />
            </button>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] texto-fraco">
            <Clock size={12} />
            Sessão iniciada em {hoje()} — o tempo total é registrado automaticamente.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function registroResumo(registros: { exercicioId: string; pesoKg: number; reps: number; concluida: boolean }[], exercicioId: string): string | null {
  const doExercicio = registros.filter((r) => r.exercicioId === exercicioId && r.concluida);
  if (!doExercicio.length) return null;
  const volume = doExercicio.reduce((a, r) => a + r.pesoKg * r.reps, 0);
  return `${doExercicio.length} séries registradas · ${formatarNumero(volume)} kg de volume neste exercício`;
}
