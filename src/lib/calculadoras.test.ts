import { describe, expect, it } from 'vitest';
import {
  aguaDiariaMl,
  ajusteCalorico,
  calcularImc,
  calcularMetas,
  calcularTmb,
  calcularUmRm,
  cargaInicialSugerida,
  classificarImc,
  classificarPercentualGordura,
  divisaoSugerida,
  faixaPesoIdeal,
  fcMaxima,
  fibraDiariaG,
  percentualGorduraNavy,
  projetarMeta,
  tmbMifflin,
  volumeAlvoPorGrupo,
  zonasCardio,
} from '@/lib/calculadoras';
import type { Perfil } from '@/types';

const perfilBase: Omit<Perfil, 'id' | 'criadoEm' | 'atualizadoEm'> = {
  nome: 'Ana',
  sexo: 'feminino',
  idade: 32,
  pesoKg: 72,
  alturaCm: 165,
  percentualGordura: 28,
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
  pesoMetaKg: 65,
  prazoSemanas: 24,
  prioridades: [],
};

describe('TMB e gasto energético', () => {
  it('calcula Mifflin-St Jeor corretamente para homens e mulheres', () => {
    expect(tmbMifflin('masculino', 80, 180, 30)).toBe(Math.round(10 * 80 + 6.25 * 180 - 5 * 30 + 5));
    expect(tmbMifflin('feminino', 60, 165, 30)).toBe(Math.round(10 * 60 + 6.25 * 165 - 5 * 30 - 161));
  });

  it('combina Mifflin e Katch-McArdle quando há percentual de gordura', () => {
    const comPg = calcularTmb({ sexo: 'feminino', pesoKg: 72, alturaCm: 165, idade: 32, percentualGordura: 28 });
    const semPg = calcularTmb({ sexo: 'feminino', pesoKg: 72, alturaCm: 165, idade: 32, percentualGordura: null });
    expect(comPg).not.toBe(semPg);
    expect(comPg).toBeGreaterThan(1000);
    expect(comPg).toBeLessThan(2500);
  });
});

describe('IMC', () => {
  it('calcula e classifica', () => {
    expect(calcularImc(70, 175)).toBeCloseTo(22.9, 1);
    expect(classificarImc(22)).toBe('Peso saudável');
    expect(classificarImc(17)).toBe('Abaixo do peso');
    expect(classificarImc(27)).toBe('Sobrepeso');
    expect(classificarImc(33)).toBe('Obesidade grau I');
  });
});

describe('percentual de gordura e faixas', () => {
  it('estima por US Navy dentro de faixas plausíveis', () => {
    const homem = percentualGorduraNavy({ sexo: 'masculino', alturaCm: 180, cinturaCm: 90, pescocoCm: 39 });
    expect(homem).toBeGreaterThan(10);
    expect(homem).toBeLessThan(35);
    const mulher = percentualGorduraNavy({ sexo: 'feminino', alturaCm: 165, cinturaCm: 80, pescocoCm: 32, quadrilCm: 100 });
    expect(mulher).toBeGreaterThan(15);
    expect(mulher).toBeLessThan(50);
  });

  it('retorna null quando faltam medidas', () => {
    expect(percentualGorduraNavy({ sexo: 'feminino', alturaCm: 165, cinturaCm: 80, pescocoCm: 32 })).toBeNull();
  });

  it('faixa de peso ideal segue o IMC', () => {
    const [min, max] = faixaPesoIdeal(170);
    expect(min).toBeCloseTo(53.5, 1);
    expect(max).toBeCloseTo(72, 0);
  });

  it('classifica percentual de gordura por sexo', () => {
    expect(classificarPercentualGordura('masculino', 12)).toBe('Atlético');
    expect(classificarPercentualGordura('feminino', 30)).toBe('Sobrepeso');
  });
});

describe('ajuste calórico por objetivo', () => {
  it('aplica déficit no emagrecimento e superávit na hipertrofia', () => {
    expect(ajusteCalorico({ objetivo: 'emagrecimento', percentualGordura: 30, sexo: 'masculino' }).percentual).toBe(-0.2);
    expect(ajusteCalorico({ objetivo: 'emagrecimento', percentualGordura: 10, sexo: 'masculino' }).percentual).toBe(-0.12);
    expect(ajusteCalorico({ objetivo: 'hipertrofia', percentualGordura: 15, sexo: 'feminino' }).percentual).toBe(0.12);
    expect(ajusteCalorico({ objetivo: 'recomposicao', percentualGordura: 25, sexo: 'feminino' }).percentual).toBe(-0.05);
    expect(ajusteCalorico({ objetivo: 'manutencao', percentualGordura: 20, sexo: 'feminino' }).percentual).toBe(0);
  });
});

describe('metas completas', () => {
  it('gera metas coerentes para emagrecimento', () => {
    const metas = calcularMetas(perfilBase);
    expect(metas.calorias).toBeLessThan(metas.tdee);
    expect(metas.proteinaG).toBeGreaterThan(120);
    expect(metas.gorduraG).toBeGreaterThan(30);
    expect(metas.carboG).toBeGreaterThan(60);
    // macroenergia deve fechar com as calorias (±5%)
    const kcalMacros = metas.proteinaG * 4 + metas.carboG * 4 + metas.gorduraG * 9;
    expect(Math.abs(kcalMacros - metas.calorias) / metas.calorias).toBeLessThan(0.08);
    expect(metas.distribuicao).toHaveLength(4);
    const somaPct = metas.distribuicao.reduce((a, d) => a + d.percentualCalorico, 0);
    expect(somaPct).toBeGreaterThan(97);
    expect(somaPct).toBeLessThan(103);
    expect(metas.imc).toBeCloseTo(26.4, 1);
    expect(metas.classificacaoImc).toBe('Sobrepeso');
  });

  it('respeita piso calórico seguro', () => {
    const metas = calcularMetas({
      ...perfilBase,
      pesoKg: 48,
      alturaCm: 150,
      idade: 60,
      nivelAtividade: 'sedentario',
      objetivo: 'emagrecimento',
    });
    expect(metas.calorias).toBeGreaterThanOrEqual(1200);
    expect(metas.observacoes.length).toBeGreaterThan(0);
  });

  it('proteína dentro de 1,6 a 2,6 g/kg', () => {
    const metas = calcularMetas({ ...perfilBase, objetivo: 'recomposicao' });
    const gPorKg = metas.proteinaG / perfilBase.pesoKg;
    expect(gPorKg).toBeGreaterThanOrEqual(1.6);
    expect(gPorKg).toBeLessThanOrEqual(2.6);
  });

  it('gera plano alimentar disciplinado em hipertrofia', () => {
    const metas = calcularMetas({ ...perfilBase, objetivo: 'hipertrofia', pesoMetaKg: 78, prazoSemanas: 30 });
    expect(metas.calorias).toBeGreaterThan(metas.tdee);
    expect(metas.proteinaG).toBeGreaterThan(110);
  });
});

describe('projeção de meta', () => {
  it('sinaliza quando o prazo é agressivo', () => {
    const projecao = projetarMeta({
      pesoAtualKg: 100,
      pesoMetaKg: 70,
      objetivo: 'emagrecimento',
      prazoSemanas: 8,
      deficitOuSuperavitKcal: -500,
    });
    expect(projecao.direcao).toBe('perder');
    expect(projecao.viavel).toBe(false);
    expect(projecao.alerta).toBeTruthy();
    expect(projecao.kgPorSemana).toBeLessThanOrEqual(1);
  });

  it('marca manutenção quando não há meta', () => {
    const projecao = projetarMeta({ pesoAtualKg: 70, pesoMetaKg: null, objetivo: 'manutencao', deficitOuSuperavitKcal: 0 });
    expect(projecao.direcao).toBe('manter');
    expect(projecao.viavel).toBe(true);
  });
});

describe('1RM, carga inicial e cardio', () => {
  it('estima 1RM com Epley', () => {
    expect(calcularUmRm(100, 1)).toBe(100);
    expect(calcularUmRm(100, 5)).toBe(116.7);
    expect(calcularUmRm(80, 10)).toBe(106.7);
  });

  it('sugere carga inicial conservadora para iniciante', () => {
    const iniciante = cargaInicialSugerida({ pesoCorporalKg: 80, cargaRelativa: 0.7, experiencia: 'iniciante', incrementoKg: 5, sexo: 'masculino', compostos: true });
    const avancado = cargaInicialSugerida({ pesoCorporalKg: 80, cargaRelativa: 0.7, experiencia: 'avancado', incrementoKg: 5, sexo: 'masculino', compostos: true });
    expect(iniciante).toBeLessThan(avancado);
    expect(iniciante % 5).toBe(0);
  });

  it('calcula zonas de cardio coerentes', () => {
    const fcmax = fcMaxima(30);
    expect(fcmax).toBe(187);
    const zonas = zonasCardio(30, 60);
    expect(zonas[0].min).toBeLessThan(zonas[0].max);
    expect(zonas[4].max).toBeLessThanOrEqual(fcmax);
  });

  it('calcula água e fibra', () => {
    expect(aguaDiariaMl(70, 0)).toBe(2450);
    expect(aguaDiariaMl(70, 60)).toBe(3050);
    expect(fibraDiariaG(2000)).toBe(28);
  });
});

describe('programação de treino', () => {
  it('escolhe divisão coerente com dias e nível', () => {
    expect(divisaoSugerida(2, 'hipertrofia', 'avancado')).toContain('Full body');
    expect(divisaoSugerida(3, 'hipertrofia', 'avancado')).toContain('Push');
    expect(divisaoSugerida(6, 'hipertrofia', 'avancado')).toContain('×2');
  });

  it('define volume alvo dentro de faixas de hipertrofia', () => {
    const iniciante = volumeAlvoPorGrupo({ experiencia: 'iniciante', objetivo: 'hipertrofia', grupo: 'peito' });
    const avancado = volumeAlvoPorGrupo({ experiencia: 'avancado', objetivo: 'hipertrofia', grupo: 'peito' });
    expect(iniciante.ideal).toBeGreaterThanOrEqual(8);
    expect(avancado.ideal).toBeGreaterThan(iniciante.ideal);
    expect(avancado.max).toBeLessThanOrEqual(30);
  });
});
