import { useMemo } from 'react';
import { Award, Flame, Lock, Medal, Sparkles, Star, Trophy } from 'lucide-react';
import { Card, Estatistica, Etiqueta, Progresso, TituloSecao, formatarNumero, juntarClasses } from '@/components/ui';
import { useAppStore, selecionarNivel } from '@/store/useAppStore';
import { CONQUISTAS, calcularNivel } from '@/lib/conquistas';
import { calcularSequencia, estatisticasGerais, recordesPessoais, volumeTotal } from '@/lib/estatisticas';

export default function Conquistas() {
  const estado = useAppStore();
  const nivel = selecionarNivel(estado);
  const desbloqueadas = useMemo(() => new Map(estado.conquistas.map((c) => [c.id, c.data])), [estado.conquistas]);
  const sequencia = estado.perfil ? calcularSequencia(estado.sessoes, estado.perfil) : null;
  const stats = estatisticasGerais(estado.sessoes, estado.checkins);
  const recordes = recordesPessoais(estado.sessoes);

  const porCategoria = useMemo(() => {
    const mapa = new Map<string, typeof CONQUISTAS>();
    for (const conquista of CONQUISTAS) {
      mapa.set(conquista.categoria, [...(mapa.get(conquista.categoria) ?? []), conquista]);
    }
    return mapa;
  }, []);

  const proximoNivel = calcularNivel(nivel.xp + nivel.xpProximoNivel - nivel.xpNoNivel);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Conquistas e nível</h1>
        <p className="mt-0.5 text-xs texto-suave">
          Cada treino, refeição registrada, pesagem e revisão vira XP. Aqui você vê a evolução — e o que ainda falta conquistar.
        </p>
      </div>

      <Card destaque className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase texto-fraco">Nível {nivel.nivel}</p>
            <p className="text-lg font-bold">{nivel.tituloNivel}</p>
          </div>
          <div className="text-right">
            <p className="numero text-lg font-bold">{nivel.xp}</p>
            <p className="text-[11px] texto-fraco">XP total</p>
          </div>
        </div>
        <Progresso valor={nivel.xpNoNivel} max={nivel.xpProximoNivel} altura={10} />
        <p className="text-[11px] texto-suave">
          Faltam {nivel.xpProximoNivel - nivel.xpNoNivel} XP para o nível {nivel.nivel + 1} ({proximoNivel.tituloNivel}). Ganhe XP: treino concluído (+60),
          revisão semanal (+80), revisão mensal (+150), pesagem (+20), refeição registrada (+8), dica lida (+12), meta de água (+15).
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Estatistica rotulo="Treinos" valor={stats.totalSessoes} legenda="concluídos" icone={<Sparkles size={12} />} />
        <Estatistica rotulo="Séries" valor={formatarNumero(stats.totalSeries)} legenda="registradas" icone={<Medal size={12} />} />
        <Estatistica rotulo="Volume" valor={formatarNumero(stats.volumeHistorico)} unidade="kg" legenda="levantados" icone={<Award size={12} />} />
        <Estatistica rotulo="Recordes" valor={Object.keys(recordes).length} legenda="exercícios com PR" icone={<Trophy size={12} />} />
      </div>

      {sequencia ? (
        <Card className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-200">
            <Flame size={20} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold">
              {sequencia.semanasConsecutivas} semana(s) consecutiva(s) cumprindo a meta de treinos
            </p>
            <p className="text-[11px] texto-suave">
              {sequencia.treinosNaSemana} de {sequencia.metaSemanal} treinos nesta semana (considerando 1 treino de folga). Sequência quebra quando você
              fica abaixo da meta por duas semanas seguidas.
            </p>
          </div>
        </Card>
      ) : null}

      <Card className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-500/15 text-brand-200">
          <Star size={20} />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">{estado.conquistas.length} de {CONQUISTAS.length} conquistas desbloqueadas</p>
          <Progresso valor={estado.conquistas.length} max={CONQUISTAS.length} />
        </div>
      </Card>

      {[...porCategoria.entries()].map(([categoria, conquistas]) => (
        <div key={categoria}>
          <TituloSecao icone={<Trophy size={14} />}>{nomeCategoria(categoria)}</TituloSecao>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {conquistas.map((conquista) => {
              const data = desbloqueadas.get(conquista.id);
              return (
                <Card key={conquista.id} className={juntarClasses('flex items-start gap-3', !data && 'opacity-70')}>
                  <span
                    className={juntarClasses(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-2xl',
                      data ? 'bg-amber-500/20 text-amber-200' : 'superficie-forte texto-fraco',
                    )}
                  >
                    {data ? <Medal size={18} /> : <Lock size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{conquista.titulo}</p>
                      <Etiqueta cor={data ? 'brand' : 'neutro'}>{conquista.xp} XP</Etiqueta>
                    </div>
                    <p className="mt-0.5 text-[11px] texto-suave">{conquista.descricao}</p>
                    {data ? <p className="mt-1 text-[11px] text-brand-300">Desbloqueada em {new Date(data).toLocaleDateString('pt-BR')}</p> : null}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      <Card className="space-y-2">
        <TituloSecao icone={<Flame size={14} />}>Estatísticas de treino</TituloSecao>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Estatistica rotulo="Duração média" valor={stats.duracaoMedia} unidade="min" legenda="por sessão" />
          <Estatistica rotulo="Esforço médio" valor={stats.esforcoMedio ?? '—'} legenda="percepção 1-10" />
          <Estatistica rotulo="Volume total" valor={formatarNumero(volumeTotal(estado.sessoes))} unidade="kg" legenda="desde o início" />
          <Estatistica rotulo="Revisões" valor={stats.revisoesFeitas} legenda="semanais feitas" />
        </div>
      </Card>
    </div>
  );
}

function nomeCategoria(categoria: string): string {
  const mapa: Record<string, string> = {
    treino: 'Treino',
    nutricao: 'Nutrição',
    progresso: 'Progresso',
    consistencia: 'Consistência',
    conhecimento: 'Conhecimento',
  };
  return mapa[categoria] ?? categoria;
}
