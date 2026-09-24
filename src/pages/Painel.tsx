import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Beef,
  CalendarCheck,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Info,
  Lightbulb,
  Play,
  Scale,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { Anel, BarraMacros, Botao, Card, Estatistica, Etiqueta, Progresso, TituloSecao, formatarNumero, juntarClasses, numeroComSinal } from '@/components/ui';
import { useDados } from '@/hooks/useDados';
import { useAppStore } from '@/store/useAppStore';
import { dicaDoDia } from '@/lib/dicas';
import { formatarDataBR, nomeDiaSemana } from '@/lib/estatisticas';
import { mensagemMotivacional } from '@/lib/coach';
import { revisaoMensalPendente, revisaoSemanalPendente } from '@/lib/revisoes';
import { formatarPesoNumero, rotuloPeso } from '@/lib/unidades';

export default function Painel() {
  const dados = useDados();
  const navegar = useNavigate();
  const registrarAgua = useAppStore((s) => s.registrarAgua);
  const { perfil, metas, plano, resumo, consumidoHoje, aguaHoje, insights, estado, nivel } = dados;

  if (!perfil || !metas || !plano) {
    return (
      <Card>
        <p className="text-sm texto-suave">Carregando seu painel…</p>
      </Card>
    );
  }

  const dica = dicaDoDia();
  const pendenteSemanal = revisaoSemanalPendente(estado);
  const pendenteMensal = revisaoMensalPendente(estado);
  const proximoDiaId = dados.proximoDiaTreino ?? plano.dias[0]?.id;
  const proximoDia = plano.dias.find((d) => d.id === proximoDiaId) ?? plano.dias[0];
  const kcalRestante = metas.calorias - consumidoHoje.kcal;
  const progressoKcal = (consumidoHoje.kcal / metas.calorias) * 100;
  const treinosHoje = estado.sessoes.filter((s) => s.concluida && s.data === new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-5">
      {/* Saudação */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase texto-fraco">{nomeDiaSemana(new Date())} · {formatarDataBR(new Date())}</p>
          <h1 className="text-xl font-bold tracking-tight">Bom treino, {perfil.nome.split(' ')[0]}</h1>
          <p className="mt-1 max-w-md text-xs texto-suave">{mensagemMotivacional(estado)}</p>
        </div>
        <div className="hidden shrink-0 sm:block">
          <Etiqueta cor={plano.deload ? 'ambar' : 'brand'}>
            <Flame size={12} /> Semana {plano.semana} · Mesociclo {plano.mesociclo}
          </Etiqueta>
        </div>
      </div>

      {/* Revisão pendente */}
      {pendenteSemanal.pendente || (pendenteMensal.pendente && estado.checkins.length >= 3) ? (
        <Card destaque className="flex items-center gap-3" onClick={() => navegar('/revisoes')}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-500/20 text-brand-200">
            <CalendarCheck size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {pendenteSemanal.pendente ? 'Revisão semanal pronta' : 'Revisão mensal pronta'}
            </p>
            <p className="truncate text-[11px] texto-suave">
              {pendenteSemanal.pendente ? pendenteSemanal.motivo : pendenteMensal.motivo}
            </p>
          </div>
          <ChevronRight size={16} className="texto-fraco" />
        </Card>
      ) : null}

      {/* Anéis do dia */}
      <Card className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <div className="flex items-center justify-center gap-5">
          <Anel progresso={progressoKcal} tamanho={112} cor="#12d486">
            <span className="numero text-lg font-bold">{Math.round(consumidoHoje.kcal)}</span>
            <span className="text-[10px] texto-fraco">de {metas.calorias} kcal</span>
          </Anel>
          <div className="grid gap-3">
            <Anel progresso={(aguaHoje / metas.aguaMl) * 100} tamanho={58} espessura={6} cor="#22d3ee">
              <Droplets size={14} className="text-cyan-300" />
            </Anel>
            <div className="text-center">
              <p className="numero text-xs font-semibold">{(aguaHoje / 1000).toFixed(1).replace('.', ',')} L</p>
              <p className="text-[10px] texto-fraco">meta {(metas.aguaMl / 1000).toFixed(1).replace('.', ',')}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <BarraMacros
            proteina={consumidoHoje.proteina}
            carbo={consumidoHoje.carbo}
            gordura={consumidoHoje.gordura}
            metaProteina={metas.proteinaG}
            metaCarbo={metas.carboG}
            metaGordura={metas.gorduraG}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Etiqueta cor={kcalRestante >= 0 ? 'brand' : 'ambar'}>
              {kcalRestante >= 0 ? `${formatarNumero(kcalRestante)} kcal restantes` : `${formatarNumero(Math.abs(kcalRestante))} kcal acima da meta`}
            </Etiqueta>
            <Etiqueta cor="neutro">
              <Beef size={12} /> {Math.round(consumidoHoje.proteina)} / {metas.proteinaG} g de proteína
            </Etiqueta>
          </div>
          <div className="flex gap-2">
            <Botao tamanho="sm" variante="neutro" onClick={() => registrarAgua(250)} icone={<Droplets size={14} />}>
              +250 ml
            </Botao>
            <Botao tamanho="sm" variante="neutro" onClick={() => navegar('/nutricao')} icone={<Utensils size={14} />}>
              Registrar refeição
            </Botao>
            <Botao tamanho="sm" variante="neutro" onClick={() => navegar('/progresso')} icone={<Scale size={14} />}>
              Peso
            </Botao>
          </div>
        </div>
      </Card>

      {/* Treino de hoje */}
      <div>
        <TituloSecao icone={<Dumbbell size={14} />} acao={<Link to="/plano-semanal" className="text-[11px] font-semibold text-brand-300">Ver semana</Link>}>
          Treino de hoje
        </TituloSecao>
        {treinosHoje.length ? (
          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-brand-300">
              <Sparkles size={16} />
              <p className="text-sm font-semibold text-[var(--texto)]">Treino concluído hoje ({treinosHoje[0].nomeDia})</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Estatistica rotulo="Volume" valor={formatarNumero(treinosHoje[0].volumeTotalKg)} unidade="kg" />
              <Estatistica rotulo="Séries" valor={treinosHoje[0].seriesConcluidas} />
              <Estatistica rotulo="Duração" valor={treinosHoje[0].duracaoMin} unidade="min" />
            </div>
            {proximoDia ? (
              <Botao variante="neutro" className="w-full" onClick={() => navegar(`/treino/${proximoDia.id}`)} icone={<Play size={15} />}>
                Fazer também: {proximoDia.nome.split('—')[0]}
              </Botao>
            ) : null}
          </Card>
        ) : proximoDia ? (
          <Card destaque className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{proximoDia.nome}</p>
                <p className="mt-0.5 text-[11px] texto-suave">
                  {proximoDia.exercicios.length} exercícios · {proximoDia.volumeTotalSeries} séries · ~{proximoDia.duracaoEstimadaMin} min
                </p>
              </div>
              <Etiqueta cor={plano.deload ? 'ambar' : 'azul'}>{plano.deload ? 'Deload' : `Semana ${plano.semana}`}</Etiqueta>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {proximoDia.exercicios.slice(0, 4).map((ex) => (
                <span key={ex.exercicioId} className="rounded-full superficie px-2.5 py-1 text-[11px] texto-suave">
                  {ex.nome}
                </span>
              ))}
              {proximoDia.exercicios.length > 4 ? <span className="rounded-full superficie px-2.5 py-1 text-[11px] texto-fraco">+{proximoDia.exercicios.length - 4}</span> : null}
            </div>
            <Botao className="w-full" onClick={() => navegar(`/treino/${proximoDia.id}`)} icone={<Play size={16} />}>
              Iniciar treino
            </Botao>
          </Card>
        ) : null}
      </div>

      {/* Resumo da semana */}
      <div>
        <TituloSecao icone={<Activity size={14} />}>Sua semana</TituloSecao>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Estatistica
            rotulo="Treinos"
            valor={`${resumo?.treinosFeitos ?? 0}/${perfil.diasPorSemana}`}
            legenda={`${formatarNumero(resumo?.volumeKg ?? 0)} kg de volume`}
            icone={<Dumbbell size={12} />}
          />
          <Estatistica
            rotulo="Peso médio"
            valor={resumo?.pesoMedio ? formatarPesoNumero(resumo.pesoMedio, estado.preferencias.unidades) : '—'}
            unidade={rotuloPeso(estado.preferencias.unidades)}
            legenda={
              resumo?.variacaoPeso !== null && resumo?.variacaoPeso !== undefined
                ? `${numeroComSinal(formatarPesoNumero(Math.abs(resumo.variacaoPeso), estado.preferencias.unidades, 1) * Math.sign(resumo.variacaoPeso))} ${rotuloPeso(estado.preferencias.unidades)} vs semana anterior`
                : 'registre 3x/semana'
            }
            icone={<TrendingUp size={12} />}
          />
          <Estatistica rotulo="Calorias médias" valor={resumo?.kcalMedia || '—'} unidade="kcal" legenda={`meta ${metas.calorias} kcal`} icone={<Utensils size={12} />} />
          <Estatistica rotulo="Proteína média" valor={resumo?.proteinaMedia || '—'} unidade="g" legenda={`meta ${metas.proteinaG} g`} icone={<Beef size={12} />} />
        </div>
        <div className="mt-2.5">
          <Progresso valor={resumo?.treinosFeitos ?? 0} max={perfil.diasPorSemana} />
        </div>
      </div>

      {/* Coach */}
      <div>
        <TituloSecao icone={<Sparkles size={14} />} acao={<span className="text-[11px] texto-fraco">priorizado pelos seus dados</span>}>
          Seu coach hoje
        </TituloSecao>
        <div className="grid gap-2.5">
          {insights.slice(0, 4).map((insight) => (
            <Card key={insight.id} className="flex items-start gap-3">
              <span
                className={juntarClasses(
                  'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-2xl',
                  insight.tipo === 'positivo' && 'bg-brand-500/15 text-brand-200',
                  insight.tipo === 'alerta' && 'bg-amber-500/15 text-amber-200',
                  insight.tipo === 'sugestao' && 'bg-sky-500/15 text-sky-200',
                  insight.tipo === 'info' && 'bg-[var(--superficie-forte)] texto-suave',
                )}
              >
                {insight.tipo === 'positivo' ? <Sparkles size={16} /> : insight.tipo === 'alerta' ? <Info size={16} /> : <Lightbulb size={16} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{insight.titulo}</p>
                {insight.texto ? <p className="mt-0.5 text-[11px] leading-relaxed texto-suave">{insight.texto}</p> : null}
                {insight.acao ? (
                  <button type="button" onClick={() => navegar(insight.acao!.rota)} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-300">
                    {insight.acao.rotulo}
                    <ArrowRight size={12} />
                  </button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Dica do dia + nível */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Card className="space-y-2" onClick={() => navegar('/dicas')}>
          <div className="flex items-center gap-2 text-amber-300">
            <Lightbulb size={16} />
            <span className="text-[11px] font-semibold uppercase">Dica do dia · {dica.categoria}</span>
          </div>
          <p className="text-sm font-semibold leading-snug">{dica.titulo}</p>
          <p className="text-[11px] leading-relaxed texto-suave">{dica.texto.slice(0, 150)}…</p>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-300">
            Ler dica completa <ArrowRight size={12} />
          </span>
        </Card>
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase texto-fraco">Nível {nivel.nivel}</span>
            <span className="numero text-[11px] texto-suave">{nivel.xp} XP</span>
          </div>
          <p className="text-sm font-semibold">{nivel.tituloNivel}</p>
          <Progresso valor={nivel.xpNoNivel} max={nivel.xpProximoNivel} />
          <p className="text-[11px] texto-fraco">
            Faltam {nivel.xpProximoNivel - nivel.xpNoNivel} XP para o nível {nivel.nivel + 1} · {estado.conquistas.length} conquistas desbloqueadas
          </p>
          <Botao variante="neutro" tamanho="sm" className="w-full" onClick={() => navegar('/conquistas')}>
            Ver conquistas
          </Botao>
        </Card>
      </div>
    </div>
  );
}
