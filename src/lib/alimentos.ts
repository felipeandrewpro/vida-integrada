import type { Alimento, CategoriaAlimento, PadraoAlimentar, RestricaoAlimentar } from '@/types';

/** Atalhos de padrão alimentar: define quem pode comer cada item. */
type PadraoTag = 'on' | 'pe' | 'vg' | 've'; // onívoro, pescetariano, vegetariano, vegano

function padroesDe(tag: PadraoTag): PadraoAlimentar[] {
  const onivoro: PadraoAlimentar[] = ['onivoro'];
  const pescetariano: PadraoAlimentar[] = ['onivoro', 'pescetariano'];
  const vegetariano: PadraoAlimentar[] = ['onivoro', 'pescetariano', 'vegetariano'];
  const vegano: PadraoAlimentar[] = ['onivoro', 'pescetariano', 'vegetariano', 'vegano'];
  return { on: onivoro, pe: pescetariano, vg: vegetariano, ve: vegano }[tag];
}

/**
 * [id, nome, categoria, kcal, proteína, carbo, gordura, fibra, porção, gramas da porção, padrão, restrições, tags, sódio]
 * Valores por 100 g (ou 100 ml para líquidos), baseados em tabelas de
 * composição de alimentos (TACO/USDA) para uso educacional.
 */
type Linha = [
  string, string, CategoriaAlimento, number, number, number, number, number, string, number, PadraoTag,
  RestricaoAlimentar[]?, string[]?, number?,
];

const LINHAS: Linha[] = [
  // ── Proteínas animais ──
  ['frango-peito', 'Peito de frango grelhado', 'proteina_animal', 165, 31, 0, 3.6, 0, '1 filé médio', 120, 'on', [], ['magro', 'barato', 'alto valor biológico']],
  ['frango-coxa', 'Coxa de frango sem pele assada', 'proteina_animal', 177, 24, 0, 8.5, 0, '1 unidade', 90, 'on', [], ['suculento']],
  ['carne-moida-patinho', 'Carne moída de patinho', 'proteina_animal', 187, 27, 0, 8.4, 0, '1 colher de servir', 100, 'on', ['carne_vermelha'], ['ferro', 'vitamina B12']],
  ['bife-alcatra', 'Bife de alcatra grelhado', 'proteina_animal', 190, 29, 0, 8, 0, '1 bife médio', 130, 'on', ['carne_vermelha'], ['ferro heme']],
  ['patinho-moido', 'Patinho moído (5% gordura)', 'proteina_animal', 155, 28, 0, 4.5, 0, '1 colher de servir', 100, 'on', ['carne_vermelha'], ['alta proteína']],
  ['lombo-suino', 'Lombo suíno assado', 'proteina_animal', 210, 29, 0, 10, 0, '1 fatia', 100, 'on', [], ['tiamina']],
  ['file-frango-empanado', 'Filé de frango empanado (assado)', 'proteina_animal', 230, 26, 10, 9, 1, '1 filé', 120, 'on', ['gluten'], ['comforto']],
  ['tilapia', 'Filé de tilápia grelhado', 'proteina_animal', 128, 26, 0, 2.7, 0, '1 filé', 130, 'pe', ['frutos_do_mar'], ['leve', 'ômega-3']],
  ['salmao', 'Salmão grelhado', 'proteina_animal', 208, 22, 0, 13, 0, '1 filé', 130, 'pe', ['frutos_do_mar'], ['ômega-3', 'vitamina D']],
  ['sardinha', 'Sardinha em água', 'proteina_animal', 180, 24, 0, 8, 0, '1 lata drenada', 84, 'pe', ['frutos_do_mar'], ['cálcio', 'barato']],
  ['atum', 'Atum em água', 'proteina_animal', 116, 26, 0, 1, 0, '1 lata drenada', 120, 'pe', ['frutos_do_mar'], ['praticidade']],
  ['camarao', 'Camarão cozido', 'proteina_animal', 99, 24, 0.2, 0.3, 0, '10 unidades médias', 100, 'pe', ['frutos_do_mar'], ['magro']],
  ['ovo', 'Ovo de galinha cozido', 'proteina_animal', 146, 13, 0.6, 9.5, 0, '1 unidade', 50, 'vg', ['ovos'], ['colina', 'barato']],
  ['clara-ovo', 'Clara de ovo', 'proteina_animal', 52, 11, 0.7, 0.2, 0, '3 claras', 100, 'vg', ['ovos'], ['proteína pura']],
  ['sardinha-molho', 'Atum/sardinha em óleo (drenado)', 'proteina_animal', 198, 24, 0, 11, 0, '1 lata drenada', 120, 'pe', ['frutos_do_mar'], ['calórico']],
  ['peru-peito', 'Peito de peru em fatias', 'proteina_animal', 105, 18, 2, 2.5, 0, '4 fatias', 60, 'on', [], ['praticidade', 'sódio alto']],
  ['figado-bovina', 'Fígado bovino grelhado', 'proteina_animal', 225, 29, 4, 9, 0, '1 fatia', 100, 'on', ['carne_vermelha'], ['ferro', 'vitamina A']],

  // ── Proteínas vegetais / lácteos proteicos ──
  ['whey', 'Whey protein concentrado', 'suplemento', 400, 78, 8, 6, 0, '1 scoop', 30, 'vg', ['lactose'], ['pós-treino', 'praticidade']],
  ['whey-isolado', 'Whey protein isolado', 'suplemento', 370, 85, 3, 2, 0, '1 scoop', 30, 'vg', [], ['zero lactose', 'pós-treino']],
  ['caseina', 'Caseína micelar', 'suplemento', 360, 76, 8, 3, 0, '1 scoop', 30, 'vg', ['lactose'], ['antes de dormir']],
  ['proteina-ervilha', 'Proteína de ervilha em pó', 'suplemento', 375, 80, 5, 5, 3, '1 scoop', 30, 've', [], ['vegano', 'pós-treino']],
  ['tofu', 'Tofu firme', 'proteina_vegetal', 144, 15, 4, 8, 2, '1 fatia grossa', 100, 've', ['soja'], ['vegano', 'cálcio']],
  ['tempeh', 'Tempeh', 'proteina_vegetal', 192, 20, 8, 11, 6, '1 fatia', 80, 've', ['soja'], ['fermentado', 'probiótico']],
  ['grao-bico', 'Grão-de-bico cozido', 'proteina_vegetal', 164, 9, 27, 2.6, 8, '1 escumadeira', 100, 've', [], ['fibra', 'folato']],
  ['feijao-preto', 'Feijão preto cozido', 'proteina_vegetal', 77, 4.5, 14, 0.5, 8.4, '1 concha média', 100, 've', [], ['fibra', 'ferro vegetal']],
  ['feijao-carioca', 'Feijão carioca cozido', 'proteina_vegetal', 76, 4.8, 13.6, 0.5, 8.5, '1 concha média', 100, 've', [], ['tradicional']],
  ['lentilha', 'Lentilha cozida', 'proteina_vegetal', 116, 9, 20, 0.4, 7.9, '1 escumadeira', 100, 've', [], ['fibra', 'ferro']],
  ['ervilha', 'Ervilha cozida', 'proteina_vegetal', 81, 5.4, 14, 0.4, 5, '1 escumadeira', 100, 've', [], ['fibra']],
  ['quinoa', 'Quinoa cozida', 'carboidrato', 120, 4.4, 21, 1.9, 2.8, '4 colheres de sopa', 100, 've', [], ['aminoácidos essenciais']],
  ['edamame', 'Edamame cozido', 'proteina_vegetal', 122, 11, 9, 5, 5, '1 xícara', 100, 've', ['soja'], ['snack proteico']],

  // ── Lácteos ──
  ['iogurte-natural', 'Iogurte natural integral', 'lacteo', 61, 3.5, 4.7, 3.3, 0, '1 pote', 170, 'vg', ['lactose'], ['probiótico']],
  ['iogurte-proteico', 'Iogurte proteico (skyr)', 'lacteo', 63, 10, 4, 0.2, 0, '1 pote', 130, 'vg', ['lactose'], ['alto em proteína']],
  ['cottage', 'Queijo cottage', 'lacteo', 98, 11, 3.4, 4.3, 0, '2 colheres de sopa', 60, 'vg', ['lactose'], ['caseína']],
  ['requeijao-light', 'Requeijão light', 'lacteo', 160, 9, 6, 10, 0, '1 colher de sopa', 20, 'vg', ['lactose'], []],
  ['queijo-minas', 'Queijo minas frescal', 'lacteo', 264, 17, 3, 20, 0, '1 fatia', 30, 'vg', ['lactose'], ['cálcio']],
  ['leite-desnatado', 'Leite desnatado', 'lacteo', 35, 3.4, 5, 0.2, 0, '1 copo', 200, 'vg', ['lactose'], ['cálcio']],
  ['leite-integral', 'Leite integral', 'lacteo', 61, 3.2, 4.7, 3.3, 0, '1 copo', 200, 'vg', ['lactose'], ['cálcio']],
  ['leite-vegetal', 'Bebida vegetal de amêndoas', 'bebida', 24, 0.6, 1.5, 1.7, 0.3, '1 copo', 200, 've', ['castanhas'], ['sem lactose']],
  ['bebida-soja', 'Bebida de soja', 'bebida', 39, 3.3, 2.5, 1.8, 0.4, '1 copo', 200, 've', ['soja'], ['proteína vegetal']],
  ['queijo-vegano', 'Queijo vegetal (castanha de caju)', 'proteina_vegetal', 220, 6, 8, 18, 2, '1 fatia', 30, 've', ['castanhas'], ['vegano']],

  // ── Carboidratos ──
  ['arroz-branco', 'Arroz branco cozido', 'carboidrato', 128, 2.5, 28, 0.2, 1.6, '4 colheres de servir', 100, 've', [], ['base brasileira']],
  ['arroz-integral', 'Arroz integral cozido', 'carboidrato', 124, 2.6, 25.8, 1, 2.7, '4 colheres de servir', 100, 've', [], ['fibra', 'mais saciedade']],
  ['batata-doce', 'Batata-doce cozida', 'carboidrato', 77, 0.6, 18.4, 0.1, 2.2, '1 unidade média', 150, 've', [], ['index glicêmico moderado']],
  ['batata-inglesa', 'Batata inglesa cozida', 'carboidrato', 86, 1.7, 19.7, 0.1, 1.8, '1 unidade média', 130, 've', [], ['potássio']],
  ['mandioca', 'Mandioca cozida', 'carboidrato', 125, 0.6, 30, 0.3, 1.8, '1 pedaço', 100, 've', [], ['energia']],
  ['macarrao-integral', 'Macarrão integral cozido', 'carboidrato', 124, 5, 25, 1, 3.5, '1 pegador', 100, 've', ['gluten'], ['fibra']],
  ['macarrao', 'Macarrão cozido', 'carboidrato', 158, 5.8, 31, 0.9, 1.8, '1 pegador', 100, 've', ['gluten'], []],
  ['aveia', 'Aveia em flocos', 'carboidrato', 394, 14, 66, 8.5, 9.1, '3 colheres de sopa', 30, 've', ['gluten'], ['betaglucana', 'saciedade']],
  ['pao-integral', 'Pão integral', 'carboidrato', 253, 9, 41, 3.7, 6, '2 fatias', 50, 've', ['gluten'], ['fibra']],
  ['pao-frances', 'Pão francês', 'carboidrato', 300, 8, 58, 3.1, 2.3, '1 unidade', 50, 've', ['gluten'], []],
  ['tapioca', 'Tapioca (goma)', 'carboidrato', 240, 0, 60, 0, 1, '3 colheres de sopa', 60, 've', [], ['sem glúten']],
  ['cuscuz-milho', 'Cuscuz de milho cozido', 'carboidrato', 113, 2.4, 25, 0.5, 1.5, '1 fatia', 100, 've', [], ['tradicional nordestino']],
  ['milho-verde', 'Milho verde cozido', 'carboidrato', 98, 3.2, 22, 1.2, 2.4, '3 colheres de sopa', 100, 've', [], []],
  ['granola', 'Granola sem açúcar', 'carboidrato', 420, 10, 64, 12, 7, '3 colheres de sopa', 30, 've', ['gluten', 'castanhas'], ['crocante']],
  ['torrada-integral', 'Torrada integral', 'carboidrato', 380, 11, 70, 4, 5, '3 unidades', 30, 've', ['gluten'], []],

  // ── Frutas ──
  ['banana', 'Banana prata', 'fruta', 92, 1.3, 23.8, 0.1, 1.9, '1 unidade', 90, 've', [], ['pré-treino', 'potássio']],
  ['maca', 'Maçã com casca', 'fruta', 56, 0.3, 14, 0.2, 2.4, '1 unidade', 130, 've', [], ['saciedade']],
  ['mamao', 'Mamão papaia', 'fruta', 40, 0.5, 10.4, 0.1, 1.8, '1 fatia', 150, 've', [], ['digestão']],
  ['manga', 'Manga', 'fruta', 64, 0.8, 16.7, 0.2, 1.6, '1 fatia', 120, 've', [], ['vitamina A']],
  ['morango', 'Morango', 'fruta', 30, 0.9, 6.8, 0.3, 1.7, '1 xícara', 150, 've', [], ['baixa caloria', 'vitamina C']],
  ['laranja', 'Laranja', 'fruta', 37, 1, 8.9, 0.1, 0.8, '1 unidade', 130, 've', [], ['vitamina C']],
  ['abacaxi', 'Abacaxi', 'fruta', 48, 0.8, 12.3, 0.1, 1, '1 fatia', 100, 've', [], ['bromelina']],
  ['melancia', 'Melancia', 'fruta', 33, 0.9, 8.1, 0.1, 0.1, '1 fatia', 200, 've', [], ['hidratação']],
  ['uva', 'Uva', 'fruta', 53, 0.7, 13.6, 0.2, 0.9, '10 unidades', 100, 've', [], []],
  ['kiwi', 'Kiwi', 'fruta', 51, 1.3, 11.5, 0.6, 2.7, '1 unidade', 80, 've', [], ['vitamina C']],
  ['abacate', 'Abacate', 'gordura', 96, 1.2, 6, 8.4, 6.3, '1/2 unidade', 100, 've', [], ['gordura boa', 'potássio']],
  ['melao', 'Melão', 'fruta', 29, 0.7, 7.5, 0.1, 0.3, '1 fatia', 150, 've', [], ['hidratação']],
  ['goiaba', 'Goiaba', 'fruta', 54, 1.1, 13, 0.4, 6.2, '1 unidade', 120, 've', [], ['fibra', 'vitamina C']],
  ['pera', 'Pera', 'fruta', 53, 0.6, 14, 0.1, 3, '1 unidade', 130, 've', [], ['fibra']],

  // ── Vegetais ──
  ['brocolis', 'Brócolis cozido no vapor', 'vegetal', 25, 2.1, 4.4, 0.5, 3.4, '1 prato de sobremesa', 100, 've', [], ['sulforafano', 'fibra']],
  ['couve', 'Couve manteiga refogada', 'vegetal', 90, 1.7, 8.7, 6, 5.7, '2 colheres de sopa', 60, 've', [], ['cálcio', 'ferro']],
  ['salada-mista', 'Salada mista (alface, rúcula, tomate)', 'vegetal', 18, 1.2, 3, 0.2, 1.8, '1 prato', 150, 've', [], ['volume', 'fibra']],
  ['cenoura', 'Cenoura crua', 'vegetal', 34, 1.3, 7.7, 0.2, 3.2, '1 unidade', 80, 've', [], ['betacaroteno']],
  ['abobrinha', 'Abobrinha refogada', 'vegetal', 19, 1.1, 3.5, 0.2, 1.6, '3 colheres de sopa', 100, 've', [], ['leve']],
  ['pepino', 'Pepino', 'vegetal', 16, 0.8, 3.6, 0.1, 1.1, '1/2 unidade', 100, 've', [], ['hidratação']],
  ['tomate', 'Tomate', 'vegetal', 15, 1.1, 3.1, 0.2, 1.2, '1 unidade', 120, 've', [], ['licopeno']],
  ['couve-flor', 'Couve-flor cozida', 'vegetal', 19, 1.2, 4.5, 0.3, 1.8, '1 prato de sobremesa', 100, 've', [], ['low carb']],
  ['espinafre', 'Espinafre refogado', 'vegetal', 38, 2.7, 3.4, 2, 2.5, '3 colheres de sopa', 80, 've', [], ['ferro', 'folato']],
  ['beterraba', 'Beterraba cozida', 'vegetal', 32, 1.3, 7.2, 0.1, 2.9, '3 colheres de sopa', 100, 've', [], ['nitrato']],
  ['vagem', 'Vagem cozida', 'vegetal', 25, 1.8, 5.4, 0.2, 3.2, '3 colheres de sopa', 100, 've', [], ['fibra']],
  ['chuchu', 'Chuchu cozido', 'vegetal', 19, 0.9, 4.8, 0.1, 1.7, '3 colheres de sopa', 100, 've', [], ['leve']],
  ['cogumelo', 'Cogumelo paris grelhado', 'vegetal', 28, 3.1, 3.3, 0.4, 1, '3 colheres de sopa', 100, 've', [], ['umami']],
  ['sopa-legumes', 'Sopa de legumes', 'vegetal', 45, 2, 8, 0.8, 2, '1 prato fundo', 300, 've', [], ['saciedade', 'volume']],

  // ── Gorduras ──
  ['azeite', 'Azeite de oliva extravirgem', 'gordura', 884, 0, 0, 100, 0, '1 colher de sopa', 13, 've', [], ['gordura monoinsaturada']],
  ['castanha-para', 'Castanha-do-pará', 'gordura', 656, 14, 12, 66, 8, '2 unidades', 10, 've', ['castanhas'], ['selênio']],
  ['amendoas', 'Amêndoas', 'gordura', 579, 21, 22, 50, 12.5, '10 unidades', 15, 've', ['castanhas'], ['vitamina E']],
  ['pasta-amendoim', 'Pasta de amendoim integral', 'gordura', 588, 25, 20, 50, 8, '1 colher de sopa', 15, 've', ['amendoim'], ['proteína vegetal']],
  ['castanha-caju', 'Castanha de caju', 'gordura', 553, 18, 30, 44, 3.7, '10 unidades', 15, 've', ['castanhas'], ['magnésio']],
  ['nozes', 'Nozes', 'gordura', 654, 15, 14, 65, 6.7, '4 unidades', 15, 've', ['castanhas'], ['ômega-3 vegetal']],
  ['chia', 'Chia', 'gordura', 486, 17, 42, 31, 34, '1 colher de sopa', 12, 've', [], ['fibra', 'ômega-3']],
  ['linhaca', 'Linhaça', 'gordura', 534, 18, 29, 42, 27, '1 colher de sopa', 12, 've', [], ['lignanas']],
  ['ovos-mexidos', 'Ovos mexidos', 'proteina_animal', 149, 10, 1.6, 11, 0, '2 unidades', 100, 'vg', ['ovos'], ['café da manhã']],
  ['azeitona', 'Azeitona verde', 'gordura', 116, 0.8, 6, 10, 3.2, '8 unidades', 30, 've', [], ['sódio']],

  // ── Bebidas ──
  ['cafe', 'Café sem açúcar', 'bebida', 2, 0.1, 0, 0, 0, '1 xícara', 50, 've', [], ['cafeína']],
  ['cha-verde', 'Chá verde', 'bebida', 1, 0, 0.2, 0, 0, '1 xícara', 200, 've', [], ['antioxidantes']],
  ['agua-coco', 'Água de coco', 'bebida', 19, 0.7, 3.7, 0.2, 0.1, '1 copo', 200, 've', [], ['eletrólitos']],
  ['suco-laranja', 'Suco de laranja natural', 'bebida', 45, 0.7, 10.4, 0.2, 0.2, '1 copo', 200, 've', [], ['vitamina C']],
  ['refrigerante-zero', 'Refrigerante zero', 'bebida', 1, 0, 0.2, 0, 0, '1 lata', 350, 've', [], ['opção de transição']],

  // ── Suplementos e complementos ──
  ['creatina', 'Creatina monoidratada', 'suplemento', 0, 0, 0, 0, 0, '1 dose', 5, 've', [], ['o suplemento mais estudado']],
  ['maltodextrina', 'Maltodextrina', 'suplemento', 380, 0, 95, 0, 0, '1 dose', 30, 've', ['gluten'], ['carboidrato rápido']],
  ['barra-proteina', 'Barra de proteína', 'suplemento', 350, 30, 35, 10, 6, '1 unidade', 40, 'vg', ['lactose', 'gluten', 'castanhas'], ['praticidade']],
  ['doce-leite-proteico', 'Pasta proteica de cacau', 'suplemento', 330, 25, 30, 12, 5, '1 colher de sopa', 20, 'vg', ['lactose'], ['sobremesa funcional']],

  // ── Temperos e extras ──
  ['temperos', 'Ervas e especiarias (orégano, pimenta, alho)', 'tempero', 30, 1.5, 5, 0.5, 2, 'a gosto', 5, 've', [], ['reduz sódio']],
  ['molho-tomate', 'Molho de tomate caseiro', 'tempero', 38, 1.5, 7, 0.5, 1.5, '3 colheres de sopa', 60, 've', [], []],
  ['shoyu', 'Molho de soja (shoyu)', 'tempero', 50, 8, 5, 0, 0.5, '1 colher de sopa', 15, 've', ['soja', 'gluten'], ['sódio alto']],
  ['mel', 'Mel', 'doce', 309, 0.4, 84, 0, 0.3, '1 colher de sopa', 20, 've', [], ['açúcar natural']],
  ['chocolate-70', 'Chocolate 70% cacau', 'doce', 598, 7.8, 46, 43, 11, '2 quadradinhos', 20, 'vg', ['lactose'], ['prazer sem culpa']],
  ['doce-leite', 'Doce de leite', 'doce', 315, 6, 60, 6, 0, '1 colher de sopa', 20, 'vg', ['lactose'], ['ocasional']],
];

export const ALIMENTOS: Alimento[] = LINHAS.map((linha) => {
  const [id, nome, categoria, kcal, proteina, carbo, gordura, fibra, porcaoLabel, porcaoGramas, padrao, restricoes, tags, sodio] = linha;
  return {
    id,
    nome,
    categoria,
    kcal,
    proteina,
    carbo,
    gordura,
    fibra,
    sodio,
    porcaoLabel,
    porcaoGramas,
    padroes: padroesDe(padrao),
    restricoes: restricoes ?? [],
    tags: tags ?? [],
  };
});

export const ALIMENTOS_POR_ID: Record<string, Alimento> = Object.fromEntries(ALIMENTOS.map((a) => [a.id, a]));

export const ROTULOS_CATEGORIA: Record<CategoriaAlimento, string> = {
  proteina_animal: 'Proteínas animais',
  proteina_vegetal: 'Proteínas vegetais',
  carboidrato: 'Carboidratos',
  vegetal: 'Vegetais e legumes',
  fruta: 'Frutas',
  gordura: 'Gorduras boas',
  lacteo: 'Lácteos',
  bebida: 'Bebidas',
  suplemento: 'Suplementos',
  tempero: 'Temperos e molhos',
  doce: 'Doces e extras',
};

export interface MacrosItem {
  kcal: number;
  proteina: number;
  carbo: number;
  gordura: number;
  fibra: number;
}

/** Calcula macros para uma quantidade em gramas de um alimento. */
export function macrosPorGramas(alimento: Alimento, gramas: number): MacrosItem {
  const f = gramas / 100;
  return {
    kcal: Math.round(alimento.kcal * f),
    proteina: Math.round(alimento.proteina * f * 10) / 10,
    carbo: Math.round(alimento.carbo * f * 10) / 10,
    gordura: Math.round(alimento.gordura * f * 10) / 10,
    fibra: Math.round(alimento.fibra * f * 10) / 10,
  };
}

export function somaMacros(itens: MacrosItem[]): MacrosItem {
  return itens.reduce<MacrosItem>(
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

/** Alimentos permitidos para o perfil (padrão alimentar + restrições). */
export function alimentosPermitidos(opcoes: { padrao: string; restricoes: string[] }): Alimento[] {
  const restricoes = opcoes.restricoes ?? [];
  return ALIMENTOS.filter(
    (a) => a.padroes.includes(opcoes.padrao as never) && !a.restricoes.some((r) => restricoes.includes(r)),
  );
}

/** Lista de substitutos com perfil de macros parecido (troca inteligente). */
export function substitutos(alimento: Alimento, opcoes: { padrao: string; restricoes: string[]; limite?: number }): Alimento[] {
  const permitidos = alimentosPermitidos(opcoes).filter((a) => a.id !== alimento.id);
  const distancia = (a: Alimento) =>
    Math.abs(a.kcal - alimento.kcal) / 200 +
    Math.abs(a.proteina - alimento.proteina) / 15 +
    Math.abs(a.carbo - alimento.carbo) / 25 +
    Math.abs(a.gordura - alimento.gordura) / 15 +
    (a.categoria === alimento.categoria ? 0 : 1.2);
  return permitidos
    .map((a) => ({ a, d: distancia(a) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, opcoes.limite ?? 4)
    .map((r) => r.a);
}

/** Gramas necessárias de um alimento para atingir certa quantidade de proteína. */
export function gramasParaProteina(alimento: Alimento, proteinaG: number): number {
  if (alimento.proteina <= 0) return 0;
  return (proteinaG / alimento.proteina) * 100;
}

/**
 * Limite máximo de porção por alimento (em gramas), usado pelo gerador de
 * refeições. Evita combinações absurdas como "260 g de queijo" ou
 * "340 g de arroz no café da manhã".
 */
export const LIMITE_MAXIMO_G: Record<string, number> = {
  // proteínas animais
  'frango-peito': 300, 'frango-coxa': 250, 'carne-moida-patinho': 250, 'bife-alcatra': 260, 'patinho-moido': 260,
  'lombo-suino': 240, 'file-frango-empanado': 200, 'tilapia': 260, 'salmao': 200, 'sardinha': 160, 'atum': 180,
  'camarao': 200, 'ovo': 150, 'clara-ovo': 300, 'sardinha-molho': 140, 'peru-peito': 100, 'figado-bovina': 150,
  'ovos-mexidos': 200,
  // proteínas vegetais / suplementos
  'whey': 40, 'whey-isolado': 40, 'caseina': 40, 'proteina-ervilha': 40, 'barra-proteina': 60, 'doce-leite-proteico': 30,
  'creatina': 10, 'maltodextrina': 50, 'tofu': 250, 'tempeh': 180, 'grao-bico': 220, 'feijao-preto': 220,
  'feijao-carioca': 220, 'lentilha': 220, 'ervilha': 180, 'edamame': 180, 'queijo-vegano': 40,
  // lácteos
  'iogurte-natural': 200, 'iogurte-proteico': 200, 'cottage': 120, 'requeijao-light': 30, 'queijo-minas': 60,
  'leite-desnatado': 300, 'leite-integral': 250,
  // carboidratos
  'arroz-branco': 280, 'arroz-integral': 280, 'batata-doce': 300, 'batata-inglesa': 300, 'mandioca': 250,
  'macarrao-integral': 280, 'macarrao': 280, 'aveia': 80, 'pao-integral': 120, 'pao-frances': 100,
  'tapioca': 120, 'cuscuz-milho': 250, 'milho-verde': 200, 'granola': 60, 'torrada-integral': 60, 'quinoa': 250,
  // vegetais e frutas
  'brocolis': 250, 'couve': 150, 'salada-mista': 250, 'cenoura': 200, 'abobrinha': 250, 'pepino': 200, 'tomate': 200,
  'couve-flor': 250, 'espinafre': 200, 'beterraba': 200, 'vagem': 200, 'chuchu': 250, 'cogumelo': 200, 'sopa-legumes': 400,
  'banana': 200, 'maca': 250, 'mamao': 250, 'manga': 250, 'morango': 250, 'laranja': 250, 'abacaxi': 250,
  'melancia': 300, 'uva': 200, 'kiwi': 200, 'melao': 300, 'goiaba': 250, 'pera': 250, 'abacate': 150,
  // gorduras
  'azeite': 20, 'castanha-para': 20, 'amendoas': 40, 'pasta-amendoim': 40, 'castanha-caju': 40, 'nozes': 40,
  'chia': 25, 'linhaca': 25, 'azeitona': 60,
  // bebidas e extras
  'agua-coco': 400, 'cafe': 200, 'cha-verde': 400, 'suco-laranja': 300, 'refrigerante-zero': 350,
  'bebida-soja': 300, 'leite-vegetal': 300, 'molho-tomate': 100, 'shoyu': 15, 'mel': 25,
  'chocolate-70': 30, 'doce-leite': 30, 'temperos': 10,
};

export function limiteMaximo(alimento: Alimento): number {
  return LIMITE_MAXIMO_G[alimento.id] ?? 200;
}

/** Densidade proteica: gramas de proteína por 100 kcal (qualidade da fonte). */
export function proteinaPor100kcal(alimento: Alimento): number {
  if (alimento.kcal <= 0) return 0;
  return (alimento.proteina / alimento.kcal) * 100;
}

/**
 * Alimentos por refeição: cada refeição tem pools contextualizados
 * (nada de arroz no café da manhã ou queijo como prato principal).
 */
export const POOL_PROTEINA: Record<string, string[]> = {
  'Café da manhã': ['ovo', 'ovos-mexidos', 'clara-ovo', 'iogurte-proteico', 'iogurte-natural', 'cottage', 'whey', 'whey-isolado', 'queijo-minas', 'peru-peito', 'tofu', 'proteina-ervilha'],
  'Lanche da manhã': ['iogurte-proteico', 'iogurte-natural', 'cottage', 'whey', 'queijo-minas', 'ovo', 'peru-peito', 'barra-proteina'],
  Almoço: ['frango-peito', 'patinho-moido', 'bife-alcatra', 'carne-moida-patinho', 'lombo-suino', 'tilapia', 'salmao', 'sardinha', 'atum', 'camarao', 'ovo', 'tofu', 'tempeh', 'grao-bico', 'feijao-preto', 'feijao-carioca', 'lentilha', 'edamame'],
  'Lanche da tarde': ['iogurte-proteico', 'iogurte-natural', 'cottage', 'whey', 'atum', 'ovo', 'queijo-minas', 'peru-peito', 'barra-proteina', 'tofu'],
  'Pré-treino': ['whey', 'iogurte-proteico', 'ovo', 'peru-peito', 'queijo-minas', 'proteina-ervilha'],
  'Pós-treino': ['whey', 'whey-isolado', 'proteina-ervilha', 'frango-peito', 'clara-ovo', 'ovo', 'atum'],
  Jantar: ['frango-peito', 'tilapia', 'salmao', 'patinho-moido', 'bife-alcatra', 'lombo-suino', 'ovo', 'atum', 'camarao', 'tofu', 'tempeh', 'grao-bico', 'lentilha', 'feijao-preto', 'edamame'],
  Ceia: ['caseina', 'iogurte-proteico', 'cottage', 'whey', 'ovo', 'queijo-minas'],
};

export const POOL_CARBO: Record<string, string[]> = {
  'Café da manhã': ['pao-integral', 'pao-frances', 'aveia', 'tapioca', 'cuscuz-milho', 'granola', 'torrada-integral', 'batata-doce'],
  'Lanche da manhã': ['granola', 'aveia', 'torrada-integral', 'pao-integral', 'banana'],
  Almoço: ['arroz-branco', 'arroz-integral', 'batata-doce', 'batata-inglesa', 'mandioca', 'macarrao-integral', 'quinoa', 'cuscuz-milho', 'milho-verde', 'feijao-carioca', 'lentilha'],
  'Lanche da tarde': ['granola', 'aveia', 'pao-integral', 'torrada-integral', 'cuscuz-milho', 'batata-doce'],
  'Pré-treino': ['tapioca', 'banana', 'pao-integral', 'aveia', 'batata-doce'],
  'Pós-treino': ['banana', 'batata-doce', 'arroz-branco', 'tapioca', 'aveia'],
  Jantar: ['arroz-integral', 'batata-doce', 'mandioca', 'quinoa', 'cuscuz-milho', 'batata-inglesa', 'lentilha', 'feijao-carioca', 'macarrao-integral'],
  Ceia: ['aveia', 'granola'],
};

export const POOL_FRUTA = ['banana', 'maca', 'mamao', 'manga', 'morango', 'laranja', 'abacaxi', 'melancia', 'uva', 'kiwi', 'melao', 'goiaba', 'pera'];
export const POOL_GORDURA = ['azeite', 'castanha-para', 'amendoas', 'pasta-amendoim', 'nozes', 'abacate', 'chia', 'linhaca', 'azeitona'];
export const POOL_VEGETAL = ['brocolis', 'salada-mista', 'abobrinha', 'couve-flor', 'vagem', 'chuchu', 'cenoura', 'beterraba', 'pepino', 'tomate', 'espinafre', 'cogumelo', 'couve'];
export const POOL_BEBIDA = ['cafe', 'cha-verde', 'leite-vegetal', 'bebida-soja', 'agua-coco'];
