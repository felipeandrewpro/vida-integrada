import { useMemo, useState } from 'react';
import { AlertTriangle, ChevronRight, Dumbbell, Filter, Lightbulb, Search, ShieldCheck, Target } from 'lucide-react';
import { Card, Chip, Etiqueta, Modal, TituloSecao, juntarClasses } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { EXERCICIOS, NOMES_GRUPOS } from '@/lib/exercicios';
import { ROTULOS_EQUIPAMENTO_ITEM } from '@/lib/equipamentos';
import { EXERCICIOS_POR_ID } from '@/lib/exercicios';
import { exerciciosCompativeis, volumeSemanalPorGrupo } from '@/lib/motorTreinos';
import { cargaInicialSugerida } from '@/lib/calculadoras';
import type { Exercicio, GrupoMuscular } from '@/types';

export default function Exercicios() {
  const perfil = useAppStore((s) => s.perfil);
  const plano = useAppStore((s) => s.plano);
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState<GrupoMuscular | 'todos'>('todos');
  const [somenteCompativeis, setSomenteCompativeis] = useState(true);
  const [detalhe, setDetalhe] = useState<Exercicio | null>(null);

  const compativeis = useMemo(() => (perfil ? exerciciosCompativeis(perfil) : EXERCICIOS), [perfil]);
  const idsCompativeis = useMemo(() => new Set(compativeis.map((e) => e.id)), [compativeis]);
  const noPlano = useMemo(() => new Set((plano?.dias.flatMap((d) => d.exercicios.map((e) => e.exercicioId)) ?? []) as string[]), [plano]);
  const volume = useMemo(() => (plano ? volumeSemanalPorGrupo(plano) : {}), [plano]);

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return EXERCICIOS.filter((ex) => {
      if (somenteCompativeis && perfil && !idsCompativeis.has(ex.id)) return false;
      if (grupo !== 'todos' && ex.grupoPrimario !== grupo) return false;
      if (!termo) return true;
      return (
        ex.nome.toLowerCase().includes(termo) ||
        (NOMES_GRUPOS[ex.grupoPrimario] ?? '').toLowerCase().includes(termo) ||
        ex.tags.some((t) => t.includes(termo)) ||
        ex.equipamentos.some((eq) => (ROTULOS_EQUIPAMENTO_ITEM[eq] ?? '').toLowerCase().includes(termo))
      );
    }).sort((a, b) => (noPlano.has(b.id) ? 1 : 0) - (noPlano.has(a.id) ? 1 : 0) || a.nome.localeCompare(b.nome));
  }, [busca, grupo, somenteCompativeis, perfil, idsCompativeis, noPlano]);

  const grupos = useMemo(() => {
    const contagem = new Map<GrupoMuscular, number>();
    for (const ex of compativeis) contagem.set(ex.grupoPrimario, (contagem.get(ex.grupoPrimario) ?? 0) + 1);
    return [...contagem.entries()].sort((a, b) => b[1] - a[1]);
  }, [compativeis]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Biblioteca de exercícios</h1>
        <p className="mt-0.5 text-xs texto-suave">
          {EXERCICIOS.length} exercícios com execução passo a passo, dicas, erros comuns, variações e contraindicações.{' '}
          {perfil ? `${compativeis.length} compatíveis com seu perfil atual.` : ''}
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 rounded-2xl superficie px-3 py-2.5">
          <Search size={16} className="texto-fraco" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, músculo, equipamento ou tag" className="w-full bg-transparent text-sm outline-none" />
        </div>
        <div className="scroll-horizontal flex gap-2 overflow-x-auto pb-1">
          <Chip ativo={somenteCompativeis} onClick={() => setSomenteCompativeis((v) => !v)} className="flex items-center gap-1">
            <ShieldCheck size={12} /> Só compatíveis comigo
          </Chip>
          <Chip ativo={grupo === 'todos'} onClick={() => setGrupo('todos')}>
            Todos
          </Chip>
          {grupos.map(([g, qtd]) => (
            <Chip key={g} ativo={grupo === g} onClick={() => setGrupo(g)}>
              {NOMES_GRUPOS[g] ?? g} · {qtd}
            </Chip>
          ))}
        </div>
        <p className="flex items-center gap-2 text-[11px] texto-fraco">
          <Filter size={12} />
          Filtro considera seu equipamento, nível de experiência e lesões cadastradas.
        </p>
      </Card>

      {noPlano.size ? (
        <Card className="space-y-2">
          <TituloSecao icone={<Target size={14} />}>No seu plano agora</TituloSecao>
          <div className="flex flex-wrap gap-1.5">
            {[...noPlano].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setDetalhe(EXERCICIOS_POR_ID[id] ?? null)}
                className="rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-200"
              >
                {EXERCICIOS_POR_ID[id]?.nome ?? id}
              </button>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {lista.map((ex) => {
          const seriesSemana = volume[ex.grupoPrimario] ?? 0;
          return (
            <Card key={ex.id} className="space-y-2" onClick={() => setDetalhe(ex)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{ex.nome}</p>
                  <p className="text-[11px] texto-suave">
                    {NOMES_GRUPOS[ex.grupoPrimario] ?? ex.grupoPrimario}
                    {ex.gruposSecundarios.length ? ` · ${ex.gruposSecundarios.map((g) => NOMES_GRUPOS[g] ?? g).join(', ')}` : ''}
                  </p>
                </div>
                <ChevronRight size={16} className="mt-1 shrink-0 texto-fraco" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Etiqueta cor={ex.composto ? 'brand' : 'neutro'}>{ex.composto ? 'Composto' : 'Isolamento'}</Etiqueta>
                <Etiqueta cor="neutro">{ex.nivelMin}</Etiqueta>
                {ex.unilateral ? <Etiqueta cor="azul">Unilateral</Etiqueta> : null}
                {noPlano.has(ex.id) ? <Etiqueta cor="brand">No seu plano</Etiqueta> : null}
                {!idsCompativeis.has(ex.id) ? <Etiqueta cor="vermelho">Ajustar para você</Etiqueta> : null}
              </div>
              <p className="text-[11px] texto-fraco">
                {ex.equipamentos.map((eq) => ROTULOS_EQUIPAMENTO_ITEM[eq] ?? eq).slice(0, 3).join(' · ')}
                {seriesSemana ? ` · ${Math.round(seriesSemana)} séries/semana no seu plano` : ''}
              </p>
            </Card>
          );
        })}
      </div>

      {lista.length === 0 ? (
        <Card>
          <p className="text-xs texto-suave">
            Nenhum exercício encontrado com esses filtros. Desative “só compatíveis comigo” para ver a biblioteca completa.
          </p>
        </Card>
      ) : null}

      <Modal aberto={!!detalhe} onFechar={() => setDetalhe(null)} titulo={detalhe?.nome ?? ''}>
        {detalhe ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <Etiqueta cor="brand">{NOMES_GRUPOS[detalhe.grupoPrimario] ?? detalhe.grupoPrimario}</Etiqueta>
              {detalhe.gruposSecundarios.map((g) => (
                <Etiqueta key={g} cor="neutro">
                  {NOMES_GRUPOS[g] ?? g}
                </Etiqueta>
              ))}
              <Etiqueta cor="azul">{detalhe.composto ? 'Composto' : 'Isolamento'}</Etiqueta>
              <Etiqueta cor="neutro">Nível {detalhe.nivelMin}</Etiqueta>
            </div>

            {perfil ? (
              <div className="rounded-2xl superficie p-3">
                <p className="text-[11px] font-semibold uppercase texto-fraco">Sugestão para o seu perfil</p>
                <p className="mt-1 text-[11px] texto-suave">
                  Carga inicial estimada:{' '}
                  <strong className="text-brand-300">
                    {detalhe.cargaRelativa > 0
                      ? `${cargaInicialSugerida({
                          pesoCorporalKg: perfil.pesoKg,
                          cargaRelativa: detalhe.cargaRelativa,
                          experiencia: perfil.experiencia,
                          incrementoKg: detalhe.incrementoKg,
                          sexo: perfil.sexo,
                          compostos: detalhe.composto,
                        })} kg`
                      : 'peso corporal'}
                  </strong>{' '}
                  · incremento de {detalhe.incrementoKg || 'progressão por dificuldade'} kg
                </p>
              </div>
            ) : null}

            <div>
              <p className="mb-1 text-xs font-semibold">Execução</p>
              <ol className="space-y-1.5 text-[11px] texto-suave">
                {detalhe.instrucoes.map((passo, i) => (
                  <li key={passo} className="flex gap-2">
                    <span className="text-brand-300">{i + 1}.</span>
                    {passo}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold">
                <Lightbulb size={13} className="text-amber-300" /> Dicas
              </p>
              <ul className="space-y-1 text-[11px] texto-suave">
                {detalhe.dicas.map((d) => (
                  <li key={d}>• {d}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold">
                <AlertTriangle size={13} className="text-amber-300" /> Erros comuns
              </p>
              <ul className="space-y-1 text-[11px] text-amber-200">
                {detalhe.errosComuns.map((e) => (
                  <li key={e}>• {e}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl superficie p-3 text-[11px] texto-suave">
              <p>
                <strong className="text-[var(--texto)]">Respiração:</strong> {detalhe.respiracao}
              </p>
              <p className="mt-2">
                <strong className="text-[var(--texto)]">Variações:</strong> {detalhe.variacoes.join(' · ')}
              </p>
              <p className="mt-2">
                <strong className="text-[var(--texto)]">Equipamentos:</strong> {detalhe.equipamentos.map((eq) => ROTULOS_EQUIPAMENTO_ITEM[eq] ?? eq).join(', ')}
              </p>
              {detalhe.contraIndicacoes.length ? (
                <p className="mt-2 text-amber-200">
                  <strong>Evitar se você tem:</strong> {detalhe.contraIndicacoes.join(', ')}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>

      <Card className="flex items-start gap-3">
        <Dumbbell size={15} className="mt-0.5 shrink-0 text-brand-300" />
        <p className="text-[11px] texto-suave">
          Aprender execução leva 3 minutos e evita meses de dor. Se sentir dor articular (não muscular), pare, reduza a amplitude e revise a técnica —
          ou busque um profissional de educação física.
        </p>
      </Card>
    </div>
  );
}
