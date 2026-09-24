import type {
  Alimento,
  DiaAlimentar,
  ItemRefeicao,
  MetasNutricionais,
  Perfil,
  RefeicaoPlanejada,
  RegistroAlimentar,
} from '@/types';
import {
  ALIMENTOS_POR_ID,
  POOL_BEBIDA,
  POOL_CARBO,
  POOL_FRUTA,
  POOL_GORDURA,
  POOL_PROTEINA,
  POOL_VEGETAL,
  ROTULOS_CATEGORIA,
  alimentosPermitidos,
  limiteMaximo,
  macrosPorGramas,
  proteinaPor100kcal,
  somaMacros,
  substitutos,
} from '@/lib/alimentos';

/** PRNG determinístico: o mesmo perfil gera sempre o mesmo plano. */
function sementeDe(texto: string): () => number {
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) {
    h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let estado = h >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function escolher<T>(lista: T[], rand: () => number, deslocamento = 0): T {
  if (!lista.length) throw new Error('Lista vazia na seleção de alimentos');
  return lista[(Math.floor(rand() * lista.length) + deslocamento) % lista.length];
}

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

/** Itens em construção, com marcação de quais podem ser ajustados no fechamento. */
interface ItemFlexivel extends ItemRefeicao {
  ajustavel: 'carboidrato' | 'proteina' | 'gordura' | 'fruta' | null;
  minimoG: number;
  maximoG: number;
}

const REFEICOES_COM_VEGETAL = ['Almoço', 'Jantar'];
const REFEICOES_COM_FRUTA = ['Café da manhã', 'Lanche da manhã', 'Lanche da tarde', 'Pré-treino', 'Pós-treino'];

function pool(nomeRefeicao: string, mapa: Record<string, string[]>, fallback: string): string[] {
  if (mapa[nomeRefeicao]) return mapa[nomeRefeicao];
  const nome = nomeRefeicao.toLowerCase();
  if (nome.includes('lanche')) return mapa[fallback === 'proteina' ? 'Lanche da tarde' : 'Lanche da tarde'] ?? mapa['Lanche da tarde'];
  if (nome.includes('pós')) return mapa['Pós-treino'];
  if (nome.includes('pré')) return mapa['Pré-treino'];
  if (nome.includes('ceia')) return mapa['Ceia'];
  return mapa['Almoço'];
}

const FONTES_VEGETAIS = new Set(['tofu', 'tempeh', 'grao-bico', 'lentilha', 'feijao-preto', 'feijao-carioca', 'edamame', 'proteina-ervilha', 'queijo-vegano']);

/**
 * Onívoros e pescetarianos recebem primeiro fontes animais (mais densas em
 * proteína e típicas da rotina brasileira); quem é vegetariano/vegano usa o
 * pool completo, que já foi filtrado pelas preferências.
 */
function poolProteinaDaRefeicao(nome: string, perfil: Perfil, permitidos: Map<string, Alimento>): string[] {
  const ids = pool(nome, POOL_PROTEINA, 'proteina');
  if (perfil.padraoAlimentar === 'vegetariano' || perfil.padraoAlimentar === 'vegano') return ids;
  const animais = ids.filter((id) => {
    const alimento = permitidos.get(id);
    return alimento && !FONTES_VEGETAIS.has(id) && alimento.categoria !== 'proteina_vegetal';
  });
  return animais.length >= 2 ? animais : ids;
}

function arredondarPratico(gramas: number, alimento: Alimento): number {
  const passo = alimento.porcaoGramas >= 100 ? 10 : 5;
  return Math.max(passo, Math.round(gramas / passo) * passo);
}

function criarItem(alimento: Alimento, gramas: number, perfil: Perfil, ajustavel: ItemFlexivel['ajustavel'], minimoG: number): ItemFlexivel {
  const maximoG = limiteMaximo(alimento);
  const g = arredondarPratico(Math.min(Math.max(gramas, minimoG), maximoG), alimento);
  const macros = macrosPorGramas(alimento, g);
  const trocas = substitutos(alimento, { padrao: perfil.padraoAlimentar, restricoes: perfil.restricoesAlimentares ?? [], limite: 3 });
  return {
    alimentoId: alimento.id,
    nome: alimento.nome,
    gramas: g,
    kcal: macros.kcal,
    proteina: macros.proteina,
    carbo: macros.carbo,
    gordura: macros.gordura,
    fibra: macros.fibra,
    substitutos: trocas.map((t) => t.nome),
    ajustavel,
    minimoG,
    maximoG,
  };
}

function totalItens(itens: ItemFlexivel[]) {
  return itens.reduce(
    (acc, i) => ({
      kcal: acc.kcal + i.kcal,
      proteina: Math.round((acc.proteina + i.proteina) * 10) / 10,
      carbo: Math.round((acc.carbo + i.carbo) * 10) / 10,
      gordura: Math.round((acc.gordura + i.gordura) * 10) / 10,
      fibra: Math.round((acc.fibra + i.fibra) * 10) / 10,
    }),
    { kcal: 0, proteina: 0, carbo: 0, gordura: 0, fibra: 0 },
  );
}

/**
 * Ajusta a porção de um item para se aproximar da meta calórica,
 * sempre respeitando os limites práticos do alimento.
 */
function ajustarPorcao(item: ItemFlexivel, deltaKcal: number, perfil: Perfil): ItemFlexivel {
  const alimento = ALIMENTOS_POR_ID[item.alimentoId];
  if (!alimento || alimento.kcal <= 0) return item;
  const gramasPorKcal = 100 / alimento.kcal;
  const novasGramas = item.gramas + deltaKcal * gramasPorKcal;
  return criarItem(alimento, novasGramas, perfil, item.ajustavel, item.minimoG);
}

/**
 * Ajuste fino de proteína: corrige a porção da fonte proteica mais densa
 * até a refeição ficar próxima da meta (para cima ou para baixo).
 */
function ajustarProteinaDaRefeicao(itens: ItemFlexivel[], metaProteina: number, perfil: Perfil): void {
  const diferenca = metaProteina - totalItens(itens).proteina;
  if (Math.abs(diferenca) <= 3) return;
  const candidatos = itens
    .map((item, indice) => ({ item, indice, densidade: proteinaPor100kcal(ALIMENTOS_POR_ID[item.alimentoId] ?? item as unknown as Alimento) }))
    .filter((c) => c.item.proteina >= 3 && ALIMENTOS_POR_ID[c.item.alimentoId]?.proteina > 0)
    .sort((a, b) => b.densidade - a.densidade);
  for (const candidato of candidatos) {
    const alimento = ALIMENTOS_POR_ID[candidato.item.alimentoId];
    const gramas = candidato.item.gramas + (diferenca / alimento.proteina) * 100;
    const novo = criarItem(alimento, gramas, perfil, candidato.item.ajustavel, Math.min(candidato.item.minimoG, 20));
    if (novo.gramas !== candidato.item.gramas) {
      itens[candidato.indice] = novo;
      return;
    }
  }
}

/**
 * Fecha as calorias da refeição mexendo apenas em carboidrato, fruta e gordura
 * (a proteína é definida pela meta proteica da refeição).
 */
function fecharCaloriasDaRefeicao(itens: ItemFlexivel[], metaKcal: number, metaProteina: number, perfil: Perfil, pisoProteicoPct = 0.65): void {
  const ordem: ItemFlexivel['ajustavel'][] = ['carboidrato', 'fruta', 'gordura'];
  for (let passe = 0; passe < 3; passe++) {
    const diferenca = metaKcal - totalItens(itens).kcal;
    if (Math.abs(diferenca) < metaKcal * 0.04) return;
    let restante = diferenca;
    for (const tipo of ordem) {
      if (Math.abs(restante) < metaKcal * 0.03) break;
      const indice = itens.findIndex((i) => i.ajustavel === tipo);
      if (indice < 0) continue;
      const ajustado = ajustarPorcao(itens[indice], restante, perfil);
      const ganho = ajustado.kcal - itens[indice].kcal;
      itens[indice] = ajustado;
      restante -= ganho;
    }
  }
  // Refeição muito acima da meta: primeiro sai a fruta, depois a gordura.
  let fechamento = totalItens(itens);
  if (fechamento.kcal > metaKcal * 1.12) {
    const indiceFruta = itens.findIndex((i) => i.ajustavel === 'fruta');
    if (indiceFruta >= 0 && fechamento.kcal - itens[indiceFruta].kcal >= metaKcal * 0.8) {
      itens.splice(indiceFruta, 1);
      fechamento = totalItens(itens);
    }
  }
  if (fechamento.kcal > metaKcal * 1.15) {
    const indiceGordura = itens.findIndex((i) => i.ajustavel === 'gordura');
    if (indiceGordura >= 0 && fechamento.kcal - itens[indiceGordura].kcal >= metaKcal * 0.85) {
      itens.splice(indiceGordura, 1);
    } else {
      escalarItens(itens, metaKcal, metaProteina, perfil, pisoProteicoPct);
    }
  } else if (fechamento.kcal < metaKcal * 0.94) {
    escalarItens(itens, metaKcal, metaProteina, perfil, pisoProteicoPct);
  }
}

/**
 * Último recurso: escala proporcional dos itens ajustáveis.
 * A fonte proteica participa apenas até o piso de ~65% da meta de proteína,
 * garantindo que a refeição feche as calorias sem perder o aporte proteico.
 */
function escalarItens(itens: ItemFlexivel[], metaKcal: number, metaProteina: number, perfil: Perfil, pisoProteicoPct = 0.65): void {
  const total = totalItens(itens);
  if (total.kcal <= 0) return;
  const fator = metaKcal / total.kcal;
  for (let i = 0; i < itens.length; i++) {
    const item = itens[i];
    if (!item.ajustavel) continue;
    const alimento = ALIMENTOS_POR_ID[item.alimentoId];
    if (item.ajustavel === 'proteina') {
      const pisoProteico = alimento.proteina > 0 ? ((metaProteina * pisoProteicoPct) / alimento.proteina) * 100 : item.minimoG;
      itens[i] = criarItem(alimento, Math.max(item.gramas * fator, pisoProteico), perfil, item.ajustavel, Math.min(item.minimoG, pisoProteico));
    } else {
      itens[i] = criarItem(alimento, item.gramas * fator, perfil, item.ajustavel, item.minimoG);
    }
  }
}

/**
 * Monta uma refeição equilibrada para a meta calórica e proteica.
 *
 * Estratégia:
 *  1. Escolhe a fonte proteica da refeição (pools contextualizados) e define
 *     a porção pela meta de proteína — com limite máximo por alimento.
 *  2. Escolhe o carboidrato da refeição e ajusta a porção pelo restante da meta.
 *  3. Acrescenta vegetais (almoço/jantar), fruta ou gordura boa quando cabe.
 *  4. Fecha as calorias mexendo no carboidrato e, se preciso, na fonte proteica.
 *  5. Garante que a proteína fique próxima da meta (reforço só quando é o caso).
 */
function montarRefeicao(opts: {
  nome: string;
  horario: string;
  foco: string;
  metaKcal: number;
  metaProteina: number;
  metaCarbo: number;
  metaGordura: number;
  perfil: Perfil;
  rand: () => number;
}): RefeicaoPlanejada {
  const { nome, horario, foco, metaKcal, metaProteina, metaCarbo, metaGordura, perfil, rand } = opts;
  const permitidos = alimentosPermitidos({ padrao: perfil.padraoAlimentar, restricoes: perfil.restricoesAlimentares ?? [] });
  const permitidosPorId = new Map(permitidos.map((a) => [a.id, a]));
  const itens: ItemFlexivel[] = [];
  const usados = new Set<string>();

  const escolher = (ids: string[], tentativas = 4): Alimento | null => {
    const disponiveis = ids.map((id) => permitidosPorId.get(id)).filter((a): a is Alimento => !!a && !usados.has(a.id));
    if (!disponiveis.length) return null;
    for (let i = 0; i < tentativas; i++) {
      const candidato = escolherAleatorio(disponiveis, rand);
      // Fontes proteicas ruins (muita caloria por grama de proteína) só entram se não houver alternativa.
      if (proteinaPor100kcal(candidato) >= 8 || i === tentativas - 1) {
        usados.add(candidato.id);
        return candidato;
      }
    }
    return disponiveis[0];
  };

  /**
   * Entre as fontes proteicas disponíveis, prioriza as que conseguem entregar
   * a proteína da refeição dentro do orçamento de calorias e do limite de
   * porção (whey, clara, frango, atum, iogurte proteico...). Mantém alguma
   * variedade sorteando entre as 4 melhores.
   */
  const escolherProteina = (ids: string[]): Alimento | null => {
    const disponiveis = ids.map((id) => permitidosPorId.get(id)).filter((a): a is Alimento => !!a && !usados.has(a.id));
    if (!disponiveis.length) return null;
    const ranqueados = disponiveis
      .map((alimento) => {
        const gramasPorProteina = (metaProteina * 0.85 / Math.max(1, alimento.proteina)) * 100;
        const gramasPorOrcamento = alimento.kcal > 0 ? ((metaKcal * 0.5) / alimento.kcal) * 100 : gramasPorProteina;
        const gramas = Math.max(10, Math.min(gramasPorProteina, gramasPorOrcamento, limiteMaximo(alimento)));
        return { alimento, entregue: (gramas * alimento.proteina) / 100 };
      })
      .sort((a, b) => b.entregue - a.entregue);
    const melhores = ranqueados.slice(0, Math.min(4, ranqueados.length)).filter((r) => r.entregue >= ranqueados[0].entregue * 0.7);
    const escolhido = escolherAleatorio(melhores.length ? melhores : ranqueados, rand).alimento;
    usados.add(escolhido.id);
    return escolhido;
  };

  // Refeições pequenas (lanches e ceia) recebem composição enxuta: menos itens,
  // porções mínimas menores, sem gordura extra — assim elas ficam perto da meta.
  const refeicaoPequena = metaKcal < 360;

  // ── 1. Fonte proteica: porção definida pela meta de proteína da refeição ──
  const fonteProteica = escolherProteina(poolProteinaDaRefeicao(nome, perfil, permitidosPorId));
  if (fonteProteica) {
    // começa um pouco abaixo do alvo: carboidratos, vegetais e frutas também trazem proteína.
    // A porção nunca passa de ~55% das calorias da refeição (refeições pequenas continuam leves).
    const gramasPorProteina = (metaProteina * 0.75 / Math.max(1, fonteProteica.proteina)) * 100;
    const gramasPorOrcamento = fonteProteica.kcal > 0 ? ((metaKcal * 0.55) / fonteProteica.kcal) * 100 : gramasPorProteina;
    const minimoProteina = refeicaoPequena ? 20 : Math.min(40, fonteProteica.porcaoGramas);
    itens.push(criarItem(fonteProteica, Math.min(gramasPorProteina, gramasPorOrcamento), perfil, 'proteina', minimoProteina));
  }

  // ── 2. Garante a proteína ANTES de fechar calorias (evita reforço depois) ──
  let totalParcial = totalItens(itens);
  let faltandoProteina = metaProteina - totalParcial.proteina;
  if (faltandoProteina > 5) {
    const indiceProteina = itens.findIndex((i) => i.ajustavel === 'proteina');
    if (indiceProteina >= 0) {
      const atual = itens[indiceProteina];
      const alimento = ALIMENTOS_POR_ID[atual.alimentoId];
      itens[indiceProteina] = criarItem(alimento, atual.gramas + (faltandoProteina / Math.max(1, alimento.proteina)) * 100, perfil, 'proteina', atual.minimoG);
      totalParcial = totalItens(itens);
      faltandoProteina = metaProteina - totalParcial.proteina;
    }
    if (faltandoProteina > 6 && totalParcial.kcal < metaKcal * 1.05 && metaKcal >= 380) {
      const reforco = escolher(['whey-isolado', 'whey', 'proteina-ervilha', 'clara-ovo', 'caseina', 'iogurte-proteico']);
      if (reforco) {
        const gramas = Math.min((faltandoProteina / Math.max(1, reforco.proteina)) * 100, limiteMaximo(reforco));
        if (gramas >= 15) itens.push(criarItem(reforco, gramas, perfil, 'proteina', 15));
      }
    }
  }


  // ── 4b. Prato brasileiro: arroz + feijão (ou lentilha) quando cabe no orçamento ──
  if (REFEICOES_COM_VEGETAL.includes(nome) && metaKcal >= 420) {
    const jaTemLegume = itens.some((i) => ['feijao-carioca', 'feijao-preto', 'lentilha', 'grao-bico'].includes(i.alimentoId));
    const carboOcupado = totalItens(itens).carbo;
    const carboLivre = metaCarbo - carboOcupado;
    if (!jaTemLegume && carboLivre > 12) {
      const legume = escolher(['feijao-carioca', 'feijao-preto', 'lentilha', 'grao-bico', 'ervilha']);
      if (legume && legume.carbo > 4) {
        // no máximo 45% do carboidrato que ainda sobra, para não estourar o macro da refeição
        const gramas = Math.min((carboLivre * 0.45 / legume.carbo) * 100, Math.max(80, legume.porcaoGramas));
        itens.push(criarItem(legume, gramas, perfil, null, 50));
      }
    }
  }

  // ── 3. Gordura boa: reservada antes do carboidrato (saúde hormonal e saciedade) ──
  const antesDaGordura = totalItens(itens);
  const espacoGordura = metaGordura - antesDaGordura.gordura;
  const espacoCalorico = metaKcal - antesDaGordura.kcal;
  const gordura = escolher(POOL_GORDURA);
  if (gordura && gordura.gordura > 0 && espacoGordura >= 3 && espacoCalorico > (refeicaoPequena ? 60 : 25)) {
    // busca cobrir o orçamento de gordura da refeição (saúde hormonal e saciedade)
    // leve folga: o fechamento de calorias tende a reduzir um pouco a porção de gordura
    const gramasPelaMeta = ((espacoGordura * 1.15) / gordura.gordura) * 100;
    const gramasPeloEspaco = (espacoCalorico * 0.5 * 100) / Math.max(1, gordura.kcal);
    const gramas = Math.max(5, Math.min(gramasPelaMeta, gramasPeloEspaco));
    itens.push(criarItem(gordura, refeicaoPequena ? Math.min(gramas, 8) : gramas, perfil, 'gordura', 5));
  }

  // ── 4. Carboidrato: fecha o orçamento de carboidrato (flexível por natureza) ──
  totalParcial = totalItens(itens);
  const carboRestante = Math.max(0, metaCarbo - totalParcial.carbo);
  const fonteCarbo = escolher(pool(nome, POOL_CARBO, 'carbo'));
  if (fonteCarbo && fonteCarbo.carbo > 3 && carboRestante > 8) {
    const gramas = (carboRestante / fonteCarbo.carbo) * 100;
    itens.push(criarItem(fonteCarbo, gramas, perfil, 'carboidrato', refeicaoPequena ? 20 : fonteCarbo.porcaoGramas >= 100 ? 50 : 30));
  }
  // ── 5. Vegetais (almoço/jantar) e fruta (demais refeições) ──
  if (REFEICOES_COM_VEGETAL.includes(nome)) {
    const vegetal = escolher(POOL_VEGETAL.concat(['sopa-legumes']));
    if (vegetal) itens.push(criarItem(vegetal, Math.max(120, vegetal.porcaoGramas), perfil, null, 80));
  }

  if (REFEICOES_COM_FRUTA.includes(nome)) {
    const fruta = escolher(POOL_FRUTA);
    if (fruta) itens.push(criarItem(fruta, Math.max(refeicaoPequena ? 60 : 80, fruta.porcaoGramas * 0.7), perfil, 'fruta', refeicaoPequena ? 40 : 60));
  }

  // ── 6. Convergência: proteína e calorias ajustadas em conjunto ──
  for (let rodada = 0; rodada < 3; rodada++) {
    ajustarProteinaDaRefeicao(itens, metaProteina, perfil);
    fecharCaloriasDaRefeicao(itens, metaKcal, metaProteina, perfil, refeicaoPequena ? 0.5 : 0.65);
  }

  // ── 7. Bebida — café e chá são livres; leite e bebidas vegetais só
  // quando ainda há espaço calórico na refeição (senão estouram a meta).
  if (['Café da manhã', 'Lanche da manhã', 'Lanche da tarde', 'Pré-treino', 'Pós-treino'].includes(nome)) {
    const espacoParaBebida = metaKcal - totalItens(itens).kcal;
    const opcoes = espacoParaBebida > 120 ? POOL_BEBIDA : ['cafe', 'cha-verde'];
    const bebida = escolher(opcoes);
    if (bebida) itens.push(criarItem(bebida, bebida.porcaoGramas, perfil, null, bebida.porcaoGramas));
  }

  const final = totalItens(itens);
  const observacoes: string[] = [];
  if (final.proteina < metaProteina * 0.85) {
    observacoes.push(
      `Esta refeição ficou com ${Math.round(final.proteina)} g de proteína (meta ${metaProteina} g). Complete com whey, iogurte proteico ou mais uma porção da fonte proteica.`,
    );
  }
  if (final.fibra < 4 && REFEICOES_COM_VEGETAL.includes(nome)) {
    observacoes.push('Aumente a porção de vegetais: ajuda na saciedade, no intestino e chega mais perto da meta de fibras.');
  }
  if (final.kcal > metaKcal * 1.2) {
    observacoes.push(`Refeição ${final.kcal - metaKcal} kcal acima da meta: reduza a porção de carboidrato ou gordura se quiser ficar exato.`);
  }

  return {
    id: `${nome.toLowerCase().replace(/\s+/g, '-')}-${Math.round(metaKcal)}`,
    nome,
    horario,
    foco,
    itens: itens.map(({ ajustavel: _a, minimoG: _m, maximoG: _x, ...item }) => item),
    kcal: final.kcal,
    proteina: final.proteina,
    carbo: final.carbo,
    gordura: final.gordura,
    fibra: final.fibra,
    metaKcal,
    observacoes,
  };
}

function escolherAleatorio<T>(lista: T[], rand: () => number): T {
  return lista[Math.floor(rand() * lista.length) % lista.length];
}

function clampNumero(valor: number, min: number, max: number): number {
  return Math.min(Math.max(valor, min), max);
}

/** Gera o plano alimentar completo (7 dias por padrão) a partir das metas. */
export function gerarPlanoAlimentar(perfil: Perfil, metas: MetasNutricionais, dias = 7): DiaAlimentar[] {
  const plano: DiaAlimentar[] = [];
  for (let d = 0; d < dias; d++) {
    const rand = sementeDe(`${perfil.id}-${perfil.pesoKg}-${perfil.objetivo}-dia-${d}`);
    const refeicoes = metas.distribuicao.map((dist) =>
      montarRefeicao({
        nome: dist.nome,
        horario: dist.horario,
        foco: dist.foco,
        metaKcal: dist.calorias,
        metaProteina: dist.proteinaG,
        metaCarbo: dist.carboG,
        metaGordura: dist.gorduraG,
        perfil,
        rand,
      }),
    );
    const totais = somaMacros(refeicoes.map((r) => ({ kcal: r.kcal, proteina: r.proteina, carbo: r.carbo, gordura: r.gordura, fibra: r.fibra })));
    plano.push({ dia: DIAS_SEMANA[d % 7], refeicoes, kcal: totais.kcal, proteina: totais.proteina, carbo: totais.carbo, gordura: totais.gordura });
  }
  return plano;
}

/** Lista de compras agregada a partir dos dias do plano. */
export function listaDeCompras(dias: DiaAlimentar[]): { categoria: string; itens: { nome: string; gramas: number; texto: string }[] }[] {
  const agregado = new Map<string, { nome: string; gramas: number; categoria: string }>();
  for (const dia of dias) {
    for (const refeicao of dia.refeicoes) {
      for (const item of refeicao.itens) {
        const alimento = ALIMENTOS_POR_ID[item.alimentoId];
        if (!alimento) continue;
        const atual = agregado.get(item.alimentoId) ?? { nome: alimento.nome, gramas: 0, categoria: ROTULOS_CATEGORIA[alimento.categoria] };
        atual.gramas += item.gramas;
        agregado.set(item.alimentoId, atual);
      }
    }
  }
  const porCategoria = new Map<string, { nome: string; gramas: number; texto: string }[]>();
  for (const valor of agregado.values()) {
    const gramas = Math.round(valor.gramas / 10) * 10;
    const texto = gramas >= 1000 ? `${(gramas / 1000).toFixed(1).replace('.', ',')} kg` : `${gramas} g`;
    const lista = porCategoria.get(valor.categoria) ?? [];
    lista.push({ nome: valor.nome, gramas, texto });
    porCategoria.set(valor.categoria, lista);
  }
  return [...porCategoria.entries()]
    .map(([categoria, itens]) => ({ categoria, itens: itens.sort((a, b) => a.nome.localeCompare(b.nome)) }))
    .sort((a, b) => b.itens.length - a.itens.length);
}

export interface ResumoDia {
  data: string;
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
  refeicoes: Record<string, number>;
}

/** Consolida os registros alimentares por dia. */
export function resumirRegistrosPorDia(registros: RegistroAlimentar[]): Record<string, ResumoDia> {
  const porDia: Record<string, ResumoDia> = {};
  for (const r of registros) {
    const dia = (porDia[r.data] = porDia[r.data] ?? {
      data: r.data,
      kcal: 0,
      proteina: 0,
      carbo: 0,
      gordura: 0,
      fibra: 0,
      refeicoes: {},
    });
    dia.kcal += r.kcal;
    dia.proteina += r.proteina;
    dia.carbo += r.carbo;
    dia.gordura += r.gordura;
    dia.fibra += r.fibra;
    dia.refeicoes[r.refeicao] = (dia.refeicoes[r.refeicao] ?? 0) + r.kcal;
  }
  for (const dia of Object.values(porDia)) {
    dia.proteina = Math.round(dia.proteina);
    dia.carbo = Math.round(dia.carbo);
    dia.gordura = Math.round(dia.gordura);
    dia.fibra = Math.round(dia.fibra);
  }
  return porDia;
}

export function registrarAlimento(opts: {
  alimento: Alimento;
  gramas: number;
  refeicao: string;
  data: string;
  origem: RegistroAlimentar['origem'];
}): RegistroAlimentar {
  const macros = macrosPorGramas(opts.alimento, opts.gramas);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    data: opts.data,
    refeicao: opts.refeicao,
    alimentoId: opts.alimento.id,
    nome: opts.alimento.nome,
    gramas: opts.gramas,
    kcal: macros.kcal,
    proteina: macros.proteina,
    carbo: macros.carbo,
    gordura: macros.gordura,
    fibra: macros.fibra,
    origem: opts.origem,
  };
}

/**
 * Troca um item por outro alimento ajustando os gramas para manter o macro
 * principal (proteína em fontes proteicas, carbo em carboidratos, etc.).
 */
export function trocarItem(item: ItemRefeicao, novo: Alimento): ItemRefeicao {
  const original = ALIMENTOS_POR_ID[item.alimentoId];
  let fator = 1;
  if (original) {
    if (original.proteina >= 8 && novo.proteina > 2) fator = original.proteina / novo.proteina;
    else if (original.carbo >= 12 && novo.carbo > 4) fator = original.carbo / novo.carbo;
    else if (original.gordura >= 10 && novo.gordura > 3) fator = original.gordura / novo.gordura;
    else fator = original.kcal > 0 ? original.kcal / Math.max(1, novo.kcal) : 1;
  }
  const gramas = arredondarPratico(item.gramas * fator, novo);
  const macros = macrosPorGramas(novo, gramas);
  return {
    alimentoId: novo.id,
    nome: novo.nome,
    gramas,
    kcal: macros.kcal,
    proteina: macros.proteina,
    carbo: macros.carbo,
    gordura: macros.gordura,
    fibra: macros.fibra,
    substitutos: substitutos(novo, { padrao: 'onivoro', restricoes: [], limite: 3 }).map((s) => s.nome),
  };
}

export interface SuplementoRecomendado {
  nome: string;
  dose: string;
  quando: string;
  porque: string;
  evidencia: 'alta' | 'moderada' | 'situacional';
  prioridade: number;
  alerta?: string;
}

/** Recomendações de suplementação baseadas em evidência e no contexto do usuário. */
export function suplementacaoRecomendada(opts: {
  perfil: Perfil;
  metas: MetasNutricionais;
  proteinaDieteticaMedia?: number;
}): SuplementoRecomendado[] {
  const { perfil, metas, proteinaDieteticaMedia } = opts;
  const lista: SuplementoRecomendado[] = [];

  lista.push({
    nome: 'Creatina monoidratada',
    dose: '3 a 5 g por dia (para 80 kg+ pode ir até 0,05 g/kg ≈ 5 g)',
    quando: 'Qualquer horário. O que importa é tomar todos os dias, inclusive em dias sem treino.',
    porque: 'O suplemento com mais evidência para ganho de força, massa muscular e até função cognitiva. Funciona por saturação, não por dose única pré-treino.',
    evidencia: 'alta',
    prioridade: 1,
  });

  const gapProteina = proteinaDieteticaMedia !== undefined ? metas.proteinaG - proteinaDieteticaMedia : null;
  if (gapProteina && gapProteina > 15) {
    lista.push({
      nome: 'Whey protein (ou proteína vegetal em pó)',
      dose: `1 dose (~25 g de proteína) — sua média está ${Math.round(gapProteina)} g abaixo da meta`,
      quando: 'Pós-treino ou no lanche em que você costuma comer menos proteína.',
      porque: 'É apenas comida em pó: parte prática para fechar a meta de proteína quando a dieta real está ficando curta.',
      evidencia: 'alta',
      prioridade: 2,
      alerta: perfil.restricoesAlimentares?.includes('lactose') ? 'Escolha whey isolado/hidrolisado ou proteína de ervilha (baixa lactose).' : undefined,
    });
  } else {
    lista.push({
      nome: 'Proteína em pó (opcional)',
      dose: '1 dose quando a meta de proteína não for atingida por comida',
      quando: 'Viagens, dias corridos ou refeições incompletas.',
      porque: 'Por enquanto sua alimentação já dá conta da proteína — suplemento aqui é conveniência, não necessidade.',
      evidencia: 'situacional',
      prioridade: 6,
    });
  }

  lista.push({
    nome: 'Cafeína',
    dose: `${Math.round(Math.min(400, perfil.pesoKg * 4))} mg (3-6 mg/kg) 30 a 45 min antes do treino`,
    quando: 'Antes do treino. Evite depois das 16h se você tem sono leve.',
    porque: 'Melhora força, resistência, percepção de esforço e foco de forma consistente.',
    evidencia: 'alta',
    prioridade: 3,
    alerta: 'Reduza a dose se sentir ansiedade, taquicardia ou insônia. Não use todos os dias para não criar tolerância.',
  });

  if (perfil.objetivo === 'hipertrofia' && perfil.experiencia !== 'iniciante') {
    lista.push({
      nome: 'Beta-alanina',
      dose: '3 a 5 g por dia, divididos em 2 tomadas',
      quando: 'Qualquer horário, todos os dias por 4+ semanas.',
      porque: 'Aumenta a carnosina muscular: ajuda em séries de 8-15 repetições e no volume total de treino.',
      evidencia: 'moderada',
      prioridade: 4,
      alerta: 'Pode causar formigamento inofensivo (parestesia) — dividir a dose reduz o efeito.',
    });
  }

  lista.push({
    nome: 'Vitamina D3',
    dose: '1.000 a 2.000 UI por dia',
    quando: 'Com uma refeição que contenha gordura.',
    porque: 'Deficiência é muito comum em quem treina indoor, e está ligada a força, imunidade e humor.',
    evidencia: 'moderada',
    prioridade: 5,
    alerta: 'Ideal medir 25-OH-vitamina D antes de suplementar em dose alta.',
  });

  lista.push({
    nome: 'Ômega-3 (EPA + DHA)',
    dose: '1 a 2 g de EPA+DHA por dia',
    quando: 'Com refeição principal.',
    porque: 'Se você come peixe menos de 2x por semana, ajuda em inflamação, recuperação e saúde cardiovascular.',
    evidencia: 'moderada',
    prioridade: 5,
  });

  if (metas.calorias < 1600) {
    lista.push({
      nome: 'Multivitamínico',
      dose: '1 dose ao dia',
      quando: 'Com o almoço.',
      porque: 'Em dietas com menos de 1.600 kcal a chance de lacunas de micronutrientes aumenta (seguro nutricional, não licença para dieta pobre).',
      evidencia: 'situacional',
      prioridade: 6,
    });
  }

  return lista.sort((a, b) => a.prioridade - b.prioridade);
}

/** Estimativa do déficit/superávit acumulado a partir da variação de peso e kcal. */
export function estimativaGastoRealMetabolico(opts: {
  kcalMediaConsumida: number;
  variacaoPesoKg: number;
  dias: number;
}): number {
  const { kcalMediaConsumida, variacaoPesoKg, dias } = opts;
  if (dias <= 0) return 0;
  const kcalPorKg = 7700;
  const deltaKcalDia = (variacaoPesoKg * kcalPorKg) / dias;
  return Math.round(kcalMediaConsumida - deltaKcalDia);
}

/** Aderência nutricional (% de dias com kcal dentro de ±10% da meta e proteína ≥ 90%). */
export function aderenciaNutricional(registros: RegistroAlimentar[], metas: MetasNutricionais, dias = 7): number {
  const resumo = resumirRegistrosPorDia(registros);
  const datas = Object.keys(resumo).slice(-dias);
  if (!datas.length) return 0;
  const ok = datas.filter((d) => {
    const r = resumo[d];
    const dentroCalorias = r.kcal >= metas.calorias * 0.9 && r.kcal <= metas.calorias * 1.1;
    const proteinaOk = r.proteina >= metas.proteinaG * 0.9;
    return dentroCalorias && proteinaOk;
  }).length;
  return Math.round((ok / dias) * 100);
}
