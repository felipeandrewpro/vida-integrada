import { describe, expect, it } from 'vitest';
import type { Perfil, RegistroAlimentar } from '@/types';
import { calcularMetas } from '@/lib/calculadoras';
import { ALIMENTOS_POR_ID, alimentosPermitidos, limiteMaximo, macrosPorGramas, somaMacros, substitutos } from '@/lib/alimentos';
import {
  aderenciaNutricional,
  gerarPlanoAlimentar,
  listaDeCompras,
  registrarAlimento,
  resumirRegistrosPorDia,
  suplementacaoRecomendada,
  trocarItem,
} from '@/lib/motorNutricional';

function perfil(over: Partial<Perfil> = {}): Perfil {
  return {
    id: 'p1',
    nome: 'Ana',
    sexo: 'feminino',
    idade: 30,
    pesoKg: 65,
    alturaCm: 165,
    percentualGordura: 25,
    nivelAtividade: 'moderado',
    experiencia: 'intermediario',
    objetivo: 'emagrecimento',
    diasPorSemana: 4,
    duracaoTreinoMin: 60,
    equipamento: 'academia_completa',
    equipamentosExtras: [],
    restricoes: ['nenhuma'],
    padraoAlimentar: 'onivoro',
    restricoesAlimentares: [],
    refeicoesPorDia: 4,
    horarioTreino: 'noite',
    pesoMetaKg: 60,
    prazoSemanas: 20,
    prioridades: [],
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
    ...over,
  };
}

describe('banco de alimentos', () => {
  it('calcula macros proporcionais à porção', () => {
    const frango = ALIMENTOS_POR_ID['frango-peito'];
    const duzentos = macrosPorGramas(frango, 200);
    expect(duzentos.proteina).toBeCloseTo(62, 0);
    expect(duzentos.kcal).toBe(330);
  });

  it('filtra alimentos por padrão alimentar e restrições', () => {
    const veganos = alimentosPermitidos({ padrao: 'vegano', restricoes: [] });
    expect(veganos.every((a) => a.padroes.includes('vegano'))).toBe(true);
    expect(veganos.some((a) => a.id === 'frango-peito')).toBe(false);

    const semLactose = alimentosPermitidos({ padrao: 'onivoro', restricoes: ['lactose'] });
    expect(semLactose.some((a) => a.restricoes.includes('lactose'))).toBe(false);
    expect(semLactose.some((a) => a.id === 'whey')).toBe(false);
    expect(semLactose.some((a) => a.id === 'frango-peito')).toBe(true);
  });

  it('sugere substitutos com perfil de macros parecido', () => {
    const trocas = substitutos(ALIMENTOS_POR_ID['frango-peito'], { padrao: 'onivoro', restricoes: [], limite: 5 });
    expect(trocas.length).toBeGreaterThan(2);
    expect(trocas[0].proteina).toBeGreaterThan(10);
  });

  it('troca item ajustando gramas para manter a proteína', () => {
    const item = {
      alimentoId: 'frango-peito',
      nome: 'Peito de frango grelhado',
      gramas: 150,
      kcal: 248,
      proteina: 46.5,
      carbo: 0,
      gordura: 5.4,
      fibra: 0,
      substitutos: [],
    };
    const substituido = trocarItem(item, ALIMENTOS_POR_ID['tilapia']);
    // tilápia tem 26 g/100 g: 46,5 g pedem ~179 g
    expect(substituido.gramas).toBeGreaterThan(150);
    expect(substituido.proteina).toBeGreaterThan(35);
    expect(substituido.alimentoId).toBe('tilapia');
  });
});

describe('plano alimentar gerado', () => {
  const p = perfil();
  const metas = calcularMetas(p);

  it('gera 7 dias com todas as refeições planejadas', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    expect(plano).toHaveLength(7);
    for (const dia of plano) {
      expect(dia.refeicoes).toHaveLength(metas.distribuicao.length);
      expect(dia.kcal).toBeGreaterThan(0);
      expect(dia.proteina).toBeGreaterThan(0);
    }
  });

  it('fica dentro de ±12% das calorias e cumpre a meta de proteína', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    for (const dia of plano) {
      expect(Math.abs(dia.kcal - metas.calorias) / metas.calorias).toBeLessThan(0.12);
      // proteína é o macro prioritário: nunca abaixo de 85% da meta e sem exageros
      expect(dia.proteina).toBeGreaterThanOrEqual(metas.proteinaG * 0.85);
      expect(dia.proteina).toBeLessThanOrEqual(metas.proteinaG * 1.3);
      // gordura suficiente para saúde hormonal (mínimo 0,45 g/kg no dia)
      expect(dia.gordura).toBeGreaterThanOrEqual(p.pesoKg * 0.45);
    }
    // e, na média da semana, pelo menos 0,6 g/kg (faixa segura para hormônios)
    const mediaGordura = plano.reduce((acc, d) => acc + d.gordura, 0) / plano.length;
    expect(mediaGordura).toBeGreaterThanOrEqual(p.pesoKg * 0.6);
  });

  it('mantém cada refeição próxima da meta (comida de verdade tem variação natural)', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    for (const dia of plano) {
      for (const refeicao of dia.refeicoes) {
        expect(Math.abs(refeicao.kcal - refeicao.metaKcal) / refeicao.metaKcal).toBeLessThan(0.35);
        expect(refeicao.itens.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('não monta combinações absurdas de porção', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    for (const dia of plano) {
      for (const refeicao of dia.refeicoes) {
        for (const item of refeicao.itens) {
          const alimento = ALIMENTOS_POR_ID[item.alimentoId];
          if (!alimento) continue;
          expect(item.gramas).toBeLessThanOrEqual(limiteMaximo(alimento));
          expect(item.gramas).toBeGreaterThan(0);
        }
      }
    }
  });

  it('usa alimentos do contexto certo em cada refeição', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    const itensDoCafe = plano.flatMap((d) => d.refeicoes.filter((r) => r.nome === 'Café da manhã').flatMap((r) => r.itens.map((i) => i.alimentoId)));
    // nada de arroz, macarrão ou feijão no café da manhã
    expect(itensDoCafe).not.toContain('arroz-branco');
    expect(itensDoCafe).not.toContain('macarrao');
    expect(itensDoCafe).not.toContain('feijao-carioca');
    const itensDoAlmoco = plano.flatMap((d) => d.refeicoes.filter((r) => r.nome === 'Almoço').flatMap((r) => r.itens.map((i) => i.alimentoId)));
    expect(itensDoAlmoco.some((id) => ['arroz-branco', 'arroz-integral', 'batata-doce', 'batata-inglesa', 'quinoa', 'cuscuz-milho', 'mandioca'].includes(id))).toBe(true);
    expect(itensDoAlmoco.some((id) => ['salada-mista', 'brocolis', 'abobrinha', 'vagem', 'couve-flor', 'chuchu', 'cenoura', 'tomate', 'espinafre', 'beterraba', 'pepino', 'cogumelo', 'couve', 'sopa-legumes'].includes(id))).toBe(true);
  });

  it('é determinístico para o mesmo perfil', () => {
    const a = gerarPlanoAlimentar(p, metas, 3);
    const b = gerarPlanoAlimentar(p, metas, 3);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('respeita restrições alimentares no plano', () => {
    const comRestricao = perfil({ restricoesAlimentares: ['lactose', 'gluten', 'frutos_do_mar'] });
    const metasRestritas = calcularMetas(comRestricao);
    const plano = gerarPlanoAlimentar(comRestricao, metasRestritas, 7);
    for (const dia of plano) {
      for (const refeicao of dia.refeicoes) {
        for (const item of refeicao.itens) {
          const alimento = ALIMENTOS_POR_ID[item.alimentoId];
          expect(alimento).toBeTruthy();
          expect(alimento.restricoes.some((r) => comRestricao.restricoesAlimentares.includes(r))).toBe(false);
        }
      }
    }
  });

  it('monta plano vegano sem ingredientes de origem animal', () => {
    const vegano = perfil({ padraoAlimentar: 'vegano', restricoesAlimentares: [] });
    const metasVeganas = calcularMetas(vegano);
    const plano = gerarPlanoAlimentar(vegano, metasVeganas, 7);
    const ids = plano.flatMap((d) => d.refeicoes.flatMap((r) => r.itens.map((i) => i.alimentoId)));
    expect(ids).not.toContain('frango-peito');
    expect(ids).not.toContain('ovo');
    expect(ids).not.toContain('iogurte-proteico');
    expect(plano[0].proteina).toBeGreaterThan(metasVeganas.proteinaG * 0.75);
  });

  it('usa porções práticas (múltiplos de 5 ou 10 g)', () => {
    const plano = gerarPlanoAlimentar(p, metas, 2);
    const itens = plano.flatMap((d) => d.refeicoes.flatMap((r) => r.itens));
    expect(itens.length).toBeGreaterThan(10);
    for (const item of itens) {
      expect(item.gramas % 5).toBe(0);
    }
  });

  it('gera lista de compras agregada por categoria', () => {
    const plano = gerarPlanoAlimentar(p, metas, 7);
    const lista = listaDeCompras(plano);
    expect(lista.length).toBeGreaterThan(3);
    const totalItens = lista.reduce((acc, grupo) => acc + grupo.itens.length, 0);
    expect(totalItens).toBeGreaterThan(15);
    for (const grupo of lista) {
      for (const item of grupo.itens) {
        expect(item.texto).toMatch(/(kg|g)$/);
      }
    }
  });
});

describe('diário alimentar', () => {
  it('consolida registros por dia e calcula aderência', () => {
    const metas = calcularMetas(perfil());
    const registros: RegistroAlimentar[] = [];
    for (let dia = 0; dia < 7; dia++) {
      const data = new Date(Date.now() - dia * 86400000).toISOString().slice(0, 10);
      registros.push(registrarAlimento({ alimento: ALIMENTOS_POR_ID['frango-peito'], gramas: Math.round((metas.proteinaG / 31) * 100), refeicao: 'Almoço', data, origem: 'busca' }));
      registros.push(registrarAlimento({ alimento: ALIMENTOS_POR_ID['ovo'], gramas: 100, refeicao: 'Café da manhã', data, origem: 'busca' }));
    }
    const resumo = resumirRegistrosPorDia(registros);
    expect(Object.keys(resumo)).toHaveLength(7);
    const aderencia = aderenciaNutricional(registros, metas, 7);
    expect(aderencia).toBeGreaterThanOrEqual(0);
    expect(aderencia).toBeLessThanOrEqual(100);
    const soma = somaMacros(registros.map((r) => ({ kcal: r.kcal, proteina: r.proteina, carbo: r.carbo, gordura: r.gordura, fibra: r.fibra })));
    expect(soma.kcal).toBeGreaterThan(0);
  });
});

describe('suplementação', () => {
  it('recomenda creatina sempre e proteína em pó quando a dieta está curta', () => {
    const p = perfil();
    const metas = calcularMetas(p);
    const recomendacao = suplementacaoRecomendada({ perfil: p, metas, proteinaDieteticaMedia: metas.proteinaG - 40 });
    expect(recomendacao[0].nome).toContain('Creatina');
    expect(recomendacao.some((s) => s.nome.includes('Whey'))).toBe(true);
    const altaDieta = suplementacaoRecomendada({ perfil: p, metas, proteinaDieteticaMedia: metas.proteinaG + 10 });
    expect(altaDieta.some((s) => s.nome.includes('opcional'))).toBe(true);
  });

  it('avisa sobre lactose quando há essa restrição', () => {
    const p = perfil({ restricoesAlimentares: ['lactose'] });
    const metas = calcularMetas(p);
    const recomendacao = suplementacaoRecomendada({ perfil: p, metas, proteinaDieteticaMedia: metas.proteinaG - 40 });
    expect(recomendacao.some((s) => s.alerta?.toLowerCase().includes('lactose'))).toBe(true);
  });

  it('não sugere beta-alanina para iniciantes', () => {
    const iniciante = perfil({ experiencia: 'iniciante', objetivo: 'hipertrofia' });
    const recomendacao = suplementacaoRecomendada({ perfil: iniciante, metas: calcularMetas(iniciante) });
    expect(recomendacao.some((s) => s.nome.includes('Beta-alanina'))).toBe(false);
  });
});
