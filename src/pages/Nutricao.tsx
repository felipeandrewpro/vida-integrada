import { useMemo, useState } from 'react';
import {
  Apple,
  Beef,
  Check,
  ChevronDown,
  Droplets,
  FlaskConical,
  Info,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Utensils,
  Wand2,
} from 'lucide-react';
import { Botao, Card, Chip, Estatistica, Etiqueta, Modal, Progresso, Segmentado, TituloSecao, formatarNumero } from '@/components/ui';
import { useDados } from '@/hooks/useDados';
import { useAppStore } from '@/store/useAppStore';
import { ALIMENTOS_POR_ID, ROTULOS_CATEGORIA, alimentosPermitidos, macrosPorGramas, substitutos } from '@/lib/alimentos';
import { listaDeCompras, suplementacaoRecomendada, trocarItem } from '@/lib/motorNutricional';
import { ROTULOS_CATEGORIA_RECEITA, receitasCompativeis } from '@/lib/receitas';
import { hoje } from '@/lib/estatisticas';
import type { ItemRefeicao, Receita } from '@/types';

type Aba = 'hoje' | 'diario' | 'plano' | 'receitas' | 'compras' | 'suplementos';

export default function Nutricao() {
  const dados = useDados();
  const { perfil, metas, planoAlimentar, diaDoPlano, consumidoHoje, itensDeHoje, aguaHoje } = dados;
  const registrarRefeicao = useAppStore((s) => s.registrarRefeicao);
  const registrarItensDoPlano = useAppStore((s) => s.registrarItensDoPlano);
  const removerRegistroAlimentar = useAppStore((s) => s.removerRegistroAlimentar);
  const registrarAgua = useAppStore((s) => s.registrarAgua);
  const definirAgua = useAppStore((s) => s.definirAgua);

  const [aba, setAba] = useState<Aba>('hoje');
  const [busca, setBusca] = useState('');
  const [detalhesReceita, setDetalhesReceita] = useState<Receita | null>(null);
  const [trocando, setTrocando] = useState<{ refeicao: string; item: ItemRefeicao } | null>(null);
  const [diaAberto, setDiaAberto] = useState(0);

  if (!perfil || !metas) {
    return (
      <Card>
        <p className="text-sm texto-suave">Complete seu perfil para ver o plano alimentar.</p>
      </Card>
    );
  }

  const permitidos = useMemo(() => alimentosPermitidos({ padrao: perfil.padraoAlimentar, restricoes: perfil.restricoesAlimentares ?? [] }), [perfil]);
  const resultadosBusca = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (termo.length < 2) return [];
    return permitidos.filter((a) => a.nome.toLowerCase().includes(termo) || a.tags.some((t) => t.includes(termo))).slice(0, 12);
  }, [busca, permitidos]);

  const listaCompras = useMemo(() => listaDeCompras(planoAlimentar), [planoAlimentar]);
  const suplementos = useMemo(
    () =>
      suplementacaoRecomendada({
        perfil,
        metas,
        proteinaDieteticaMedia: dados.estado.checkins.length ? dados.estado.checkins[dados.estado.checkins.length - 1].proteinaMedia : undefined,
      }),
    [perfil, metas, dados.estado.checkins],
  );
  const receitas = useMemo(() => receitasCompativeis(perfil), [perfil]);

  const kcalRestante = metas.calorias - consumidoHoje.kcal;
  const progressoKcal = (consumidoHoje.kcal / metas.calorias) * 100;
  const metaAgua = metas.aguaMl;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Nutrição</h1>
          <p className="mt-0.5 text-xs texto-suave">
{metas.calorias} kcal · {metas.proteinaG} g de proteína · {metas.distribuicao.length} refeições por dia
          </p>
        </div>
        <Etiqueta cor={metas.ajusteCaloricoPct < 0 ? 'brand' : metas.ajusteCaloricoPct > 0 ? 'azul' : 'neutro'}>
          {metas.ajusteCaloricoPct > 0 ? '+' : ''}
          {metas.ajusteCaloricoPct}% vs manutenção ({metas.tdee} kcal)
        </Etiqueta>
      </div>

      <Segmentado
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: 'hoje', nome: 'Hoje' },
          { valor: 'diario', nome: 'Diário' },
          { valor: 'plano', nome: 'Plano 7 dias' },
          { valor: 'receitas', nome: 'Receitas' },
          { valor: 'compras', nome: 'Compras' },
          { valor: 'suplementos', nome: 'Suplementos' },
        ]}
      />

      {aba === 'hoje' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Estatistica rotulo="Consumido" valor={formatarNumero(consumidoHoje.kcal)} unidade="kcal" legenda={`${formatarNumero(Math.abs(kcalRestante))} kcal ${kcalRestante >= 0 ? 'restantes' : 'acima'}`} />
              <Estatistica rotulo="Proteína" valor={Math.round(consumidoHoje.proteina)} unidade="g" legenda={`meta ${metas.proteinaG} g`} cor="var(--color-proteina)" />
              <Estatistica rotulo="Carboidrato" valor={Math.round(consumidoHoje.carbo)} unidade="g" legenda={`meta ${metas.carboG} g`} cor="var(--color-carbo)" />
              <Estatistica rotulo="Gordura" valor={Math.round(consumidoHoje.gordura)} unidade="g" legenda={`meta ${metas.gorduraG} g`} cor="var(--color-gordura)" />
            </div>
            <Progresso valor={progressoKcal} altura={10} />
            <p className="text-[11px] texto-suave">
              Fibras: {Math.round(consumidoHoje.fibra)} g de {metas.fibraG} g · Meta de sódio: até {metas.sodioMg} mg
            </p>
          </Card>

          {/* Água */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Droplets size={16} className="text-cyan-300" />
                Hidratação
              </p>
              <span className="numero text-sm font-bold">
                {(aguaHoje / 1000).toFixed(2).replace('.', ',')} / {(metaAgua / 1000).toFixed(1).replace('.', ',')} L
              </span>
            </div>
            <Progresso valor={aguaHoje} max={metaAgua} cor="var(--color-agua)" altura={10} />
            <div className="flex flex-wrap gap-2">
              {[250, 500, 750].map((ml) => (
                <Botao key={ml} tamanho="sm" variante="neutro" onClick={() => registrarAgua(ml)} icone={<Plus size={13} />}>
                  {ml} ml
                </Botao>
              ))}
              <Botao tamanho="sm" variante="fantasma" onClick={() => definirAgua(0)} icone={<RotateCcw size={13} />}>
                Zerar
              </Botao>
            </div>
            <p className="text-[11px] texto-fraco">
              Base de 35 ml/kg + 500-750 ml por hora de treino. Urina amarelo-claro é o melhor marcador de hidratação.
            </p>
          </Card>

          {/* Refeições do plano de hoje */}
          <div>
            <TituloSecao icone={<Utensils size={14} />} acao={<span className="text-[11px] texto-fraco">{diaDoPlano?.dia}</span>}>
              Plano de hoje
            </TituloSecao>
            <div className="grid gap-2.5">
              {diaDoPlano?.refeicoes.map((refeicao) => {
                const jaRegistrada = itensDeHoje.some((i) => i.refeicao === refeicao.nome);
                return (
                  <Card key={refeicao.id} className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold">
                          {refeicao.horario} · {refeicao.nome}
                        </p>
                        <p className="text-[11px] texto-suave">
                          {refeicao.kcal} kcal · {refeicao.proteina} g proteína · {refeicao.carbo} g carbo · {refeicao.gordura} g gordura
                        </p>
                      </div>
                      {jaRegistrada ? <Etiqueta cor="brand">Registrada</Etiqueta> : null}
                    </div>
                    <div className="space-y-1.5">
                      {refeicao.itens.map((item) => (
                        <div key={`${refeicao.id}-${item.alimentoId}`} className="flex items-center gap-2 text-[11px]">
                          <span className="flex-1 texto-suave">
                            {item.nome} — <strong className="text-[var(--texto)]">{item.gramas} g</strong>
                          </span>
                          <span className="numero texto-fraco">{item.kcal} kcal · {item.proteina} P</span>
                          <button
                            type="button"
                            onClick={() => setTrocando({ refeicao: refeicao.nome, item })}
                            className="rounded-lg superficie px-2 py-1 text-[10px] font-semibold text-brand-300"
                          >
                            trocar
                          </button>
                        </div>
                      ))}
                    </div>
                    {refeicao.observacoes.length ? (
                      <p className="text-[11px] text-amber-200">{refeicao.observacoes[0]}</p>
                    ) : null}
                    <div className="flex gap-2">
                      <Botao
                        tamanho="sm"
                        variante={jaRegistrada ? 'fantasma' : 'primario'}
                        onClick={() => registrarItensDoPlano(refeicao.itens.map((i) => ({ alimentoId: i.alimentoId, gramas: i.gramas })), refeicao.nome)}
                        icone={<Check size={13} />}
                      >
                        {jaRegistrada ? 'Registrar novamente' : 'Registrei esta refeição'}
                      </Botao>
                    </div>
                    <p className="text-[11px] texto-fraco">{refeicao.foco}</p>
                  </Card>
                );
              })}
            </div>
          </div>

          {metas.observacoes.length ? (
            <Card className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase texto-fraco">Observações das suas metas</p>
              {metas.observacoes.map((obs) => (
                <p key={obs} className="flex gap-2 text-[11px] texto-suave">
                  <Sparkles size={12} className="mt-0.5 shrink-0 text-brand-300" />
                  {obs}
                </p>
              ))}
            </Card>
          ) : null}
        </div>
      ) : null}

      {aba === 'diario' ? (
        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-sm font-semibold">Registrar alimento</p>
            <div className="flex items-center gap-2 rounded-2xl superficie px-3 py-2.5">
              <Search size={16} className="texto-fraco" />
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar alimento (ex.: frango, arroz, ovo)" className="w-full bg-transparent text-sm outline-none" />
            </div>
            {resultadosBusca.length ? (
              <div className="grid gap-1.5">
                {resultadosBusca.map((alimento) => (
                  <RegistrarAlimentoLinha
                    key={alimento.id}
                    alimentoId={alimento.id}
                    onRegistrar={(gramas, refeicao) => {
                      registrarRefeicao({ alimentoId: alimento.id, gramas, refeicao });
                      setBusca('');
                    }}
                    refeicoes={metas.distribuicao.map((d) => d.nome)}
                  />
                ))}
              </div>
            ) : busca.length >= 2 ? (
              <p className="text-[11px] texto-fraco">Nenhum alimento encontrado com “{busca}”. Tente outro termo.</p>
            ) : (
              <p className="text-[11px] texto-fraco">
                {permitidos.length} alimentos disponíveis respeitando seu padrão alimentar e restrições ({perfil.restricoesAlimentares.length
                  ? perfil.restricoesAlimentares.join(', ')
                  : 'sem restrições'}).
              </p>
            )}
          </Card>

          <div>
            <TituloSecao icone={<Apple size={14} />} acao={<span className="text-[11px] texto-fraco">{hoje()}</span>}>
              O que você comeu hoje
            </TituloSecao>
            {itensDeHoje.length === 0 ? (
              <Card>
                <p className="text-xs texto-suave">Nada registrado ainda hoje. Registre suas refeições para a revisão semanal ajustar suas metas com precisão.</p>
              </Card>
            ) : (
              <div className="grid gap-2.5">
                {metas.distribuicao.map((dist) => {
                  const itens = itensDeHoje.filter((i) => i.refeicao === dist.nome);
                  if (!itens.length) return null;
                  const total = itens.reduce((a, i) => a + i.kcal, 0);
                  const prot = itens.reduce((a, i) => a + i.proteina, 0);
                  return (
                    <Card key={dist.nome} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{dist.nome}</p>
                        <span className="numero text-[11px] texto-suave">
                          {Math.round(total)} / {dist.calorias} kcal · {Math.round(prot)} g proteína
                        </span>
                      </div>
                      <Progresso valor={total} max={dist.calorias} altura={6} />
                      <div className="space-y-1.5">
                        {itens.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 text-[11px]">
                            <span className="flex-1 texto-suave">
                              {item.nome} — {item.gramas} g
                            </span>
                            <span className="numero texto-fraco">{item.kcal} kcal</span>
                            <button type="button" onClick={() => removerRegistroAlimentar(item.id)} className="rounded-lg superficie p-1.5" aria-label="Remover">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </Card>
                  );
                })}
                <Card className="grid grid-cols-4 gap-2">
                  <Estatistica rotulo="kcal" valor={Math.round(consumidoHoje.kcal)} legenda={`meta ${metas.calorias}`} />
                  <Estatistica rotulo="Proteína" valor={`${Math.round(consumidoHoje.proteina)}g`} legenda={`meta ${metas.proteinaG}g`} />
                  <Estatistica rotulo="Carbo" valor={`${Math.round(consumidoHoje.carbo)}g`} legenda={`meta ${metas.carboG}g`} />
                  <Estatistica rotulo="Gordura" valor={`${Math.round(consumidoHoje.gordura)}g`} legenda={`meta ${metas.gorduraG}g`} />
                </Card>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {aba === 'plano' ? (
        <div className="space-y-3">
          <Card className="flex items-start gap-3">
            <Info size={16} className="mt-0.5 shrink-0 text-brand-300" />
            <p className="text-[11px] texto-suave">
              Plano de 7 dias gerado a partir das suas metas ({metas.calorias} kcal, {metas.proteinaG} g de proteína), padrão {perfil.padraoAlimentar} e
              restrições alimentares. Toque em “trocar” para substituir qualquer alimento mantendo os macros.
            </p>
          </Card>
          {planoAlimentar.map((dia, indice) => (
            <Card key={dia.dia} className="space-y-2">
              <button type="button" onClick={() => setDiaAberto(diaAberto === indice ? -1 : indice)} className="flex w-full items-center justify-between gap-3 text-left">
                <span>
                  <span className="block text-sm font-bold">{dia.dia}</span>
                  <span className="numero block text-[11px] texto-suave">
                    {dia.kcal} kcal · {Math.round(dia.proteina)} P · {Math.round(dia.carbo)} C · {Math.round(dia.gordura)} G
                  </span>
                </span>
                <ChevronDown size={16} className={diaAberto === indice ? 'rotate-180 transition' : 'transition'} />
              </button>
              {diaAberto === indice ? (
                <div className="space-y-3 pt-2">
                  {dia.refeicoes.map((refeicao) => (
                    <div key={refeicao.id} className="rounded-2xl superficie p-3">
                      <p className="text-xs font-semibold">
                        {refeicao.horario} · {refeicao.nome} — {refeicao.kcal} kcal
                      </p>
                      <div className="mt-2 space-y-1">
                        {refeicao.itens.map((item) => (
                          <div key={`${refeicao.id}-${item.alimentoId}`} className="flex items-center gap-2 text-[11px]">
                            <span className="flex-1 texto-suave">{item.nome}</span>
                            <span className="numero texto-fraco">{item.gramas} g</span>
                            <button type="button" onClick={() => setTrocando({ refeicao: refeicao.nome, item })} className="rounded-lg superficie px-2 py-0.5 text-[10px] font-semibold text-brand-300">
                              trocar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      ) : null}

      {aba === 'receitas' ? (
        <div className="space-y-3">
          <Card className="flex items-start gap-3">
            <Wand2 size={16} className="mt-0.5 shrink-0 text-brand-300" />
            <p className="text-[11px] texto-suave">
              {receitas.length} receitas compatíveis com seu padrão alimentar ({perfil.padraoAlimentar}). Todas com macros por porção e tempo de preparo.
            </p>
          </Card>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {receitas.map((receita) => (
              <Card key={receita.id} className="space-y-2" onClick={() => setDetalhesReceita(receita)}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold">{receita.nome}</p>
                  <Etiqueta cor="neutro">{receita.tempoMin} min</Etiqueta>
                </div>
                <p className="text-[11px] texto-suave">{ROTULOS_CATEGORIA_RECEITA[receita.categoria]} · {receita.porcoes} porção(ões)</p>
                <div className="flex flex-wrap gap-1.5">
                  <Etiqueta cor="ambar">{receita.kcal} kcal</Etiqueta>
                  <Etiqueta cor="azul">{receita.proteina} g proteína</Etiqueta>
                  {receita.tags.slice(0, 2).map((tag) => (
                    <Etiqueta key={tag} cor="neutro">
                      {tag}
                    </Etiqueta>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {aba === 'compras' ? (
        <div className="space-y-3">
          <Card className="flex items-start gap-3">
            <ShoppingCart size={16} className="mt-0.5 shrink-0 text-brand-300" />
            <p className="text-[11px] texto-suave">
              Lista gerada a partir do seu plano de 7 dias. Comprar com lista reduz compra por impulso e evita faltar proteína no meio da semana.
            </p>
          </Card>
          {listaCompras.map((grupo) => (
            <Card key={grupo.categoria} className="space-y-2">
              <p className="text-[11px] font-semibold uppercase texto-fraco">{grupo.categoria}</p>
              <div className="grid gap-1">
                {grupo.itens.map((item) => (
                  <div key={item.nome} className="flex items-center justify-between text-xs">
                    <span className="texto-suave">{item.nome}</span>
                    <span className="numero font-semibold">{item.texto}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {aba === 'suplementos' ? (
        <div className="space-y-3">
          <Card className="flex items-start gap-3">
            <FlaskConical size={16} className="mt-0.5 shrink-0 text-brand-300" />
            <p className="text-[11px] texto-suave">
              Ordem de prioridade baseada em evidência científica e no seu contexto. Suplemento é complemento: treino, comida de verdade e sono vêm
              sempre primeiro.
            </p>
          </Card>
          {suplementos.map((sup) => (
            <Card key={sup.nome} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold">{sup.nome}</p>
                <Etiqueta cor={sup.evidencia === 'alta' ? 'brand' : sup.evidencia === 'moderada' ? 'azul' : 'neutro'}>Evidência {sup.evidencia}</Etiqueta>
              </div>
              <p className="text-xs text-brand-200">{sup.dose}</p>
              <p className="text-[11px] texto-suave">{sup.quando}</p>
              <p className="text-[11px] texto-suave">{sup.porque}</p>
              {sup.alerta ? <p className="text-[11px] text-amber-200">⚠ {sup.alerta}</p> : null}
            </Card>
          ))}
          <Card className="text-[11px] texto-fraco">
            As informações acima são educativas e não constituem prescrição. Pessoas com doença renal, hepática, cardíaca, gestantes e lactantes devem
            consultar profissional de saúde antes de usar qualquer suplemento.
          </Card>
        </div>
      ) : null}

      {/* Modal de troca de alimento */}
      <Modal aberto={!!trocando} onFechar={() => setTrocando(null)} titulo={`Trocar ${trocando?.item.nome ?? ''}`}>
        {trocando ? (
          <div className="space-y-3">
            <p className="text-[11px] texto-suave">
              Atual: {trocando.item.gramas} g · {trocando.item.kcal} kcal · {trocando.item.proteina} g de proteína. As opções abaixo mantêm o perfil de
              macros ao ajustar a porção.
            </p>
            <div className="grid gap-2">
              {substitutos(ALIMENTOS_POR_ID[trocando.item.alimentoId], { padrao: perfil.padraoAlimentar, restricoes: perfil.restricoesAlimentares ?? [], limite: 8 }).map((alternativa) => {
                const novo = trocarItem(trocando.item, alternativa);
                return (
                  <button
                    key={alternativa.id}
                    type="button"
                    onClick={() => {
                      registrarRefeicao({ alimentoId: alternativa.id, gramas: novo.gramas, refeicao: trocando.refeicao, origem: 'plano' });
                      setTrocando(null);
                    }}
                    className="flex items-center justify-between gap-3 rounded-2xl superficie px-3 py-2.5 text-left"
                  >
                    <span>
                      <span className="block text-sm font-medium">{alternativa.nome}</span>
                      <span className="block text-[11px] texto-fraco">
                        {novo.gramas} g · {novo.kcal} kcal · {novo.proteina} g proteína
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold text-brand-300">usar</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Modal de receita */}
      <Modal aberto={!!detalhesReceita} onFechar={() => setDetalhesReceita(null)} titulo={detalhesReceita?.nome ?? ''}>
        {detalhesReceita ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Etiqueta cor="ambar">{detalhesReceita.kcal} kcal</Etiqueta>
              <Etiqueta cor="azul">{detalhesReceita.proteina} g proteína</Etiqueta>
              <Etiqueta cor="neutro">{detalhesReceita.carbo} g carbo</Etiqueta>
              <Etiqueta cor="violeta">{detalhesReceita.gordura} g gordura</Etiqueta>
              <Etiqueta cor="neutro">{detalhesReceita.tempoMin} min</Etiqueta>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold">Ingredientes ({detalhesReceita.porcoes} porção)</p>
              <ul className="space-y-1 text-[11px] texto-suave">
                {detalhesReceita.ingredientes.map((ing) => (
                  <li key={ing.nome} className="flex justify-between gap-3">
                    <span>{ing.nome}</span>
                    <span className="texto-fraco">{ing.quantidade}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold">Modo de preparo</p>
              <ol className="space-y-1.5 text-[11px] texto-suave">
                {detalhesReceita.modoPreparo.map((passo, i) => (
                  <li key={passo} className="flex gap-2">
                    <span className="text-brand-300">{i + 1}.</span>
                    {passo}
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex gap-2">
              <Botao
                className="flex-1"
                onClick={() => {
                  const itens = detalhesReceita.ingredientes
                    .filter((i) => i.alimentoId && ALIMENTOS_POR_ID[i.alimentoId])
                    .map((i) => {
                      const alimento = ALIMENTOS_POR_ID[i.alimentoId as string];
                      const gramas = extrairGramas(i.quantidade) || alimento.porcaoGramas;
                      return { alimentoId: alimento.id, gramas };
                    });
                  if (itens.length) registrarItensDoPlano(itens, refeicaoDaCategoria(detalhesReceita.categoria));
                  setDetalhesReceita(null);
                }}
                icone={<Plus size={15} />}
              >
                Adicionar ao diário
              </Botao>
              <Botao variante="neutro" onClick={() => setDetalhesReceita(null)}>
                Fechar
              </Botao>
            </div>
          </div>
        ) : null}
      </Modal>

      <Card className="space-y-2">
        <TituloSecao icone={<Beef size={14} />}>Equivalências rápidas de proteína</TituloSecao>
        <div className="grid gap-1.5 text-[11px] texto-suave sm:grid-cols-2">
          {[
            '1 ovo = 6 g de proteína',
            '100 g de frango = 31 g',
            '1 scoop de whey = 24 g',
            '1 pote de iogurte proteico = 13 g',
            '100 g de tilápia = 26 g',
            '100 g de tofu = 15 g',
            '1 concha de feijão = 5 g',
            '100 g de cottage = 11 g',
          ].map((linha) => (
            <span key={linha} className="flex items-center gap-2">
              <Check size={12} className="text-brand-300" />
              {linha}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

const REFEICAO_POR_CATEGORIA_RECEITA: Record<Receita['categoria'], string> = {
  cafe_da_manha: 'Café da manhã',
  almoco_jantar: 'Almoço',
  lanche: 'Lanche da tarde',
  pre_treino: 'Pré-treino',
  pos_treino: 'Pós-treino',
  sobremesa: 'Ceia',
};

function refeicaoDaCategoria(categoria: Receita['categoria']): string {
  return REFEICAO_POR_CATEGORIA_RECEITA[categoria];
}

function extrairGramas(quantidade: string): number | null {
  const match = quantidade.match(/(\d+([.,]\d+)?)\s*(g|ml)/i);
  if (match) return Number(match[1].replace(',', '.'));
  const unidade = quantidade.match(/^(\d+)\s*(unidade|unidades|scoop|colher|fatia|concha|pote|lata)/i);
  if (unidade) return Number(unidade[1]) * 50;
  return null;
}

function RegistrarAlimentoLinha({
  alimentoId,
  onRegistrar,
  refeicoes,
}: {
  alimentoId: string;
  onRegistrar: (gramas: number, refeicao: string) => void;
  refeicoes: string[];
}) {
  const alimento = ALIMENTOS_POR_ID[alimentoId];
  const [gramas, setGramas] = useState(String(alimento?.porcaoGramas ?? 100));
  const [refeicao, setRefeicao] = useState(refeicoes[0] ?? 'Almoço');
  const macros = alimento ? macrosPorGramas(alimento, Number(gramas) || 0) : null;

  if (!alimento) return null;
  return (
    <div className="rounded-2xl superficie p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span>
          <span className="block text-xs font-semibold">{alimento.nome}</span>
          <span className="block text-[10px] texto-fraco">
            {ROTULOS_CATEGORIA[alimento.categoria]} · {alimento.porcaoLabel}
          </span>
        </span>
        <span className="numero text-[11px] texto-suave">
          {macros?.kcal ?? 0} kcal · {macros?.proteina ?? 0} P
        </span>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <input
          type="number"
          value={gramas}
          onChange={(e) => setGramas(e.target.value)}
          className="w-20 rounded-xl superficie px-2 py-1.5 text-xs numero outline-none"
          aria-label="Gramas"
        />
        <select value={refeicao} onChange={(e) => setRefeicao(e.target.value)} className="flex-1 rounded-xl superficie bg-transparent px-2 py-1.5 text-xs outline-none">
          {refeicoes.map((r) => (
            <option key={r} value={r} className="bg-[var(--fundo-elevado)]">
              {r}
            </option>
          ))}
        </select>
        <Botao tamanho="sm" onClick={() => onRegistrar(Number(gramas) || 0, refeicao)} icone={<Plus size={13} />}>
          Add
        </Botao>
      </div>
    </div>
  );
}
