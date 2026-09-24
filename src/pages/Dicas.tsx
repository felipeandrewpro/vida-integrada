import { useMemo, useState } from 'react';
import { BookOpen, Compass, Filter, Heart, Lightbulb, Search, Sparkles, Star } from 'lucide-react';
import { Botao, Card, Chip, Etiqueta, Modal, Segmentado, TituloSecao, juntarClasses } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { DICAS, ROTULOS_DICA, buscarDicas, dicaDoDia, dicasPorObjetivo } from '@/lib/dicas';
import { TRILHAS, trilhaPorId } from '@/lib/trilhas';
import { ROTULOS_OBJETIVO } from '@/lib/rotulos';
import type { Dica, Trilha } from '@/types';

export default function Dicas() {
  const perfil = useAppStore((s) => s.perfil);
  const dicasLidas = useAppStore((s) => s.dicasLidas);
  const favoritas = useAppStore((s) => s.dicasFavoritas);
  const lerDica = useAppStore((s) => s.lerDica);
  const alternarFavorita = useAppStore((s) => s.alternarDicaFavorita);
  const trilhasConcluidas = useAppStore((s) => s.trilhasConcluidas);
  const concluirTrilha = useAppStore((s) => s.concluirTrilha);

  const [aba, setAba] = useState<'para-voce' | 'biblioteca' | 'trilhas' | 'favoritas'>('para-voce');
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string | undefined>(undefined);
  const [detalhe, setDetalhe] = useState<Dica | null>(null);
  const [trilhaAberta, setTrilhaAberta] = useState<Trilha | null>(null);

  const paraVoce = useMemo(() => (perfil ? dicasPorObjetivo(perfil.objetivo) : DICAS), [perfil]);
  const resultados = useMemo(() => buscarDicas(busca, categoria), [busca, categoria]);
  const doDia = dicaDoDia();

  const categorias = useMemo(() => Object.entries(ROTULOS_DICA), []);

  const abrirDica = (dica: Dica) => {
    setDetalhe(dica);
    lerDica(dica.id);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Dicas</h1>
        <p className="mt-0.5 text-xs texto-suave">
          {DICAS.length} orientações organizadas por objetivo, categoria e nível de evidência científica. Sem promessa mágica: só o que funciona e o que
          a ciência mostra.
        </p>
      </div>

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'para-voce', nome: 'Para você' },
          { valor: 'biblioteca', nome: 'Biblioteca' },
          { valor: 'trilhas', nome: 'Trilhas' },
          { valor: 'favoritas', nome: `Favoritas (${favoritas.length})` },
        ]}
      />

      {aba === 'para-voce' ? (
        <div className="space-y-4">
          <Card destaque className="space-y-2">
            <div className="flex items-center gap-2 text-amber-300">
              <Lightbulb size={16} />
              <span className="text-[11px] font-semibold uppercase">Dica do dia</span>
            </div>
            <p className="text-sm font-bold leading-snug">{doDia.titulo}</p>
            <p className="text-xs leading-relaxed texto-suave">{doDia.texto}</p>
            {doDia.passos?.length ? (
              <ul className="space-y-1 text-[11px] texto-suave">
                {doDia.passos.map((passo) => (
                  <li key={passo}>• {passo}</li>
                ))}
              </ul>
            ) : null}
            <div className="flex items-center gap-2">
              <Botao tamanho="sm" variante="neutro" onClick={() => alternarFavorita(doDia.id)} icone={<Heart size={13} />}>
                {favoritas.includes(doDia.id) ? 'Salva' : 'Salvar'}
              </Botao>
              <Etiqueta cor="neutro">{ROTULOS_DICA[doDia.categoria]}</Etiqueta>
              <Etiqueta cor="azul">Evidência {doDia.evidencia}</Etiqueta>
            </div>
          </Card>

          <div>
            <TituloSecao icone={<Sparkles size={14} />}>
              Selecionadas para {perfil ? ROTULOS_OBJETIVO[perfil.objetivo].nome : 'seu objetivo'}
            </TituloSecao>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {paraVoce.map((dica) => (
                <Card key={dica.id} className={juntarClasses('space-y-2', dicasLidas.includes(dica.id) && 'opacity-90')} onClick={() => abrirDica(dica)}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug">{dica.titulo}</p>
                    {dicasLidas.includes(dica.id) ? <Etiqueta cor="brand">lida</Etiqueta> : null}
                  </div>
                  <p className="text-[11px] leading-relaxed texto-suave">{dica.texto.slice(0, 130)}…</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Etiqueta cor="neutro">{ROTULOS_DICA[dica.categoria]}</Etiqueta>
                    <Etiqueta cor={dica.evidencia === 'alta' ? 'brand' : dica.evidencia === 'moderada' ? 'azul' : 'neutro'}>Evidência {dica.evidencia}</Etiqueta>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {aba === 'biblioteca' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center gap-2 rounded-2xl superficie px-3 py-2.5">
              <Search size={16} className="texto-fraco" />
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar dica por tema, tag ou palavra" className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="scroll-horizontal flex gap-2 overflow-x-auto pb-1">
              <Chip ativo={!categoria} onClick={() => setCategoria(undefined)}>
                <Filter size={12} className="mr-1" /> Todas
              </Chip>
              {categorias.map(([chave, nome]) => (
                <Chip key={chave} ativo={categoria === chave} onClick={() => setCategoria(chave)}>
                  {nome}
                </Chip>
              ))}
            </div>
          </Card>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {resultados.map((dica) => (
              <Card key={dica.id} className="space-y-2" onClick={() => abrirDica(dica)}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-snug">{dica.titulo}</p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      alternarFavorita(dica.id);
                    }}
                    className="shrink-0 rounded-lg superficie p-1.5"
                    aria-label="Favoritar"
                  >
                    <Star size={13} className={favoritas.includes(dica.id) ? 'fill-amber-300 text-amber-300' : 'texto-fraco'} />
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed texto-suave">{dica.texto.slice(0, 140)}…</p>
                <div className="flex flex-wrap gap-1.5">
                  <Etiqueta cor="neutro">{ROTULOS_DICA[dica.categoria]}</Etiqueta>
                  {dica.tags.slice(0, 2).map((tag) => (
                    <Etiqueta key={tag} cor="neutro">
                      {tag}
                    </Etiqueta>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          {resultados.length === 0 ? (
            <Card>
              <p className="text-xs texto-suave">Nenhuma dica encontrada. Tente outra palavra — por exemplo “proteína”, “sono”, “planalto” ou “deload”.</p>
            </Card>
          ) : null}
        </div>
      ) : null}

      {aba === 'trilhas' ? (
        <div className="space-y-3">
          <Card className="flex items-start gap-3">
            <Compass size={16} className="mt-0.5 shrink-0 text-brand-300" />
            <p className="text-[11px] texto-suave">
              Trilhas são pequenos programas guiados. Cada passo traz o que fazer e onde registrar no app. Concluir uma trilha rende 200 XP.
            </p>
          </Card>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {TRILHAS.map((trilha) => (
              <Card key={trilha.id} className="space-y-2" onClick={() => setTrilhaAberta(trilha)}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold">{trilha.titulo}</p>
                  {trilhasConcluidas.includes(trilha.id) ? <Etiqueta cor="brand">concluída</Etiqueta> : <Etiqueta cor="neutro">{trilha.duracaoDias} dias</Etiqueta>}
                </div>
                <p className="text-[11px] texto-suave">{trilha.descricao}</p>
                <p className="text-[11px] texto-fraco">{trilha.passos.length} passos · {trilha.objetivos.map((o) => ROTULOS_OBJETIVO[o].curto).join(', ')}</p>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {aba === 'favoritas' ? (
        <div className="space-y-3">
          {favoritas.length === 0 ? (
            <Card>
              <p className="text-xs texto-suave">Você ainda não salvou dicas. Toque na estrela de qualquer dica para guardar aqui.</p>
            </Card>
          ) : (
            favoritas.map((id) => {
              const dica = DICAS.find((d) => d.id === id);
              if (!dica) return null;
              return (
                <Card key={id} className="space-y-1.5" onClick={() => abrirDica(dica)}>
                  <p className="text-sm font-semibold">{dica.titulo}</p>
                  <p className="text-[11px] texto-suave">{dica.texto.slice(0, 160)}…</p>
                  <Etiqueta cor="neutro">{ROTULOS_DICA[dica.categoria]}</Etiqueta>
                </Card>
              );
            })
          )}
        </div>
      ) : null}

      <Modal aberto={!!detalhe} onFechar={() => setDetalhe(null)} titulo={detalhe?.titulo ?? ''}>
        {detalhe ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Etiqueta cor="neutro">{ROTULOS_DICA[detalhe.categoria]}</Etiqueta>
              <Etiqueta cor={detalhe.evidencia === 'alta' ? 'brand' : detalhe.evidencia === 'moderada' ? 'azul' : 'neutro'}>Evidência {detalhe.evidencia}</Etiqueta>
              {detalhe.tags.map((tag) => (
                <Etiqueta key={tag} cor="neutro">
                  {tag}
                </Etiqueta>
              ))}
            </div>
            <p className="text-sm leading-relaxed texto-suave">{detalhe.texto}</p>
            {detalhe.passos?.length ? (
              <div className="rounded-2xl superficie p-3">
                <p className="mb-1.5 text-[11px] font-semibold uppercase texto-fraco">Como aplicar hoje</p>
                <ol className="space-y-1.5 text-[11px] texto-suave">
                  {detalhe.passos.map((passo, i) => (
                    <li key={passo} className="flex gap-2">
                      <span className="text-brand-300">{i + 1}.</span>
                      {passo}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            <div className="flex gap-2">
              <Botao variante={favoritas.includes(detalhe.id) ? 'primario' : 'neutro'} onClick={() => alternarFavorita(detalhe.id)} icone={<Heart size={14} />}>
                {favoritas.includes(detalhe.id) ? 'Salva nas favoritas' : 'Salvar dica'}
              </Botao>
              <Botao variante="fantasma" onClick={() => setDetalhe(null)}>
                Fechar
              </Botao>
            </div>
            <p className="text-[11px] texto-fraco">
              Conteúdo educativo baseado em diretrizes de sociedades de medicina do esporte, nutrição e exercício. Não substitui orientação
              individualizada de profissional de saúde.
            </p>
          </div>
        ) : null}
      </Modal>

      <Modal aberto={!!trilhaAberta} onFechar={() => setTrilhaAberta(null)} titulo={trilhaAberta?.titulo ?? ''}>
        {trilhaAberta ? (
          <div className="space-y-3">
            <p className="text-xs texto-suave">{trilhaAberta.descricao}</p>
            <p className="text-[11px] texto-fraco">{trilhaAberta.duracaoDias} dias · {trilhaAberta.passos.length} passos</p>
            <div className="space-y-2">
              {trilhaAberta.passos.map((passo, i) => (
                <div key={passo.titulo} className="rounded-2xl superficie p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {i + 1}. {passo.titulo}
                    </p>
                    {passo.acao ? <Etiqueta cor="neutro">{passo.acao}</Etiqueta> : null}
                  </div>
                  <p className="mt-1 text-[11px] texto-suave">{passo.texto}</p>
                </div>
              ))}
            </div>
            <Botao
              className="w-full"
              onClick={() => {
                concluirTrilha(trilhaAberta.id);
                setTrilhaAberta(null);
              }}
              icone={<BookOpen size={15} />}
            >
              {trilhasConcluidas.includes(trilhaAberta.id) ? 'Concluída novamente (+200 XP)' : 'Marcar trilha como concluída (+200 XP)'}
            </Botao>
          </div>
        ) : null}
      </Modal>

      <Card className="flex items-start gap-3">
        <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-300" />
        <p className="text-[11px] texto-suave">
          Aplicar 1 dica por semana já muda o resultado no fim do ano. Evite tentar mudar tudo de uma vez: hábito construído com calma dura mais que
          motivação.
        </p>
      </Card>
      {trilhaPorId('primeiros-30-dias') && perfil ? null : null}
    </div>
  );
}
