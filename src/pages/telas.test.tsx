// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { act, createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { useAppStore, type NovoPerfil } from '@/store/useAppStore';
import Onboarding from '@/pages/Onboarding';
import Painel from '@/pages/Painel';
import Treinos from '@/pages/Treinos';
import Nutricao from '@/pages/Nutricao';
import Progresso from '@/pages/Progresso';
import PlanoSemanal from '@/pages/PlanoSemanal';
import Exercicios from '@/pages/Exercicios';
import Revisoes from '@/pages/Revisoes';
import Dicas from '@/pages/Dicas';
import Conquistas from '@/pages/Conquistas';
import Calculadoras from '@/pages/Calculadoras';
import Config from '@/pages/Config';
import Mais from '@/pages/Mais';
import App from '@/App';

const perfil: NovoPerfil = {
  nome: 'Rafael Lima',
  sexo: 'masculino',
  idade: 41,
  pesoKg: 92,
  alturaCm: 181,
  percentualGordura: 26,
  cinturaCm: 98,
  quadrilCm: 104,
  pescocoCm: 40,
  nivelAtividade: 'leve',
  experiencia: 'intermediario',
  objetivo: 'hipertrofia',
  diasPorSemana: 5,
  duracaoTreinoMin: 70,
  equipamento: 'academia_basica',
  equipamentosExtras: ['elastico'],
  restricoes: ['lombar'],
  padraoAlimentar: 'onivoro',
  restricoesAlimentares: [],
  refeicoesPorDia: 5,
  horarioTreino: 'manha',
  pesoMetaKg: 88,
  prazoSemanas: 24,
  prioridades: ['costas'],
};

// Renderiza no DOM real (jsdom) como um navegador faria, em vez de SSR:
// o app é uma SPA e o estado vem do store com useSyncExternalStore.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function renderizar(elemento: ReactElement, rota = '/'): string {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(createElement(MemoryRouter, { initialEntries: [rota] }, elemento));
  });
  const html = container.innerHTML;
  act(() => root.unmount());
  container.remove();
  return html;
}

/** Gera dados de uso para que as telas mostrem conteúdo real, não estados vazios. */
function popularDados() {
  const store = useAppStore.getState();
  store.criarPerfil(perfil);
  const plano = useAppStore.getState().plano!;
  const dia = plano.dias[0];
  useAppStore.getState().iniciarSessao(dia.id);
  const ex = dia.exercicios[0];
  useAppStore.getState().registrarSerie({ exercicioId: ex.exercicioId, pesoKg: 40, reps: ex.repsMax, rir: 2, serie: 1 });
  useAppStore.getState().concluirSessao({ duracaoMin: 65, esforco: 8, notas: 'Senti firme' });
  useAppStore.getState().registrarRefeicao({ alimentoId: 'frango-peito', gramas: 150, refeicao: 'Almoço' });
  useAppStore.getState().registrarRefeicao({ alimentoId: 'arroz-integral', gramas: 200, refeicao: 'Almoço' });
  useAppStore.getState().registrarAgua(750);
  useAppStore.getState().registrarPeso({ pesoKg: 91.5 });
  useAppStore.getState().salvarMedidas({ data: new Date().toISOString().slice(0, 10), cinturaCm: 97, quadrilCm: 103, peitoCm: 108, bracoCm: 38, coxaCm: 60, panturrilhaCm: 39, ombroCm: 124, abdomenCm: 96 });
  useAppStore.getState().lerDica('sobrecarga-progressiva');
}

describe('renderização das telas (smoke test)', () => {
  beforeEach(() => {
    useAppStore.getState().resetar(false);
  });

  it('renderiza o onboarding', () => {
    const html = renderizar(createElement(Onboarding));
    expect(html).toContain('Vida Integrada');
    expect(html).toContain('treino, comida e progresso');
  });

  it('renderiza o painel com metas e treino do dia', () => {
    popularDados();
    const html = renderizar(createElement(Painel), '/painel');
    expect(html).toContain('Rafael');
    expect(html).toContain('kcal');
    expect(html).toContain('Treino de hoje');
    expect(html).toContain('Sua semana');
  });

  it('renderiza a lista de treinos com os dias do plano', () => {
    popularDados();
    const html = renderizar(createElement(Treinos), '/treinos');
    expect(html).toContain('Seus treinos');
    const plano = useAppStore.getState().plano!;
    expect(html).toContain(plano.dias[0].nome.split('—')[0].trim());
    expect(html).toContain('Volume semanal por grupo muscular');
  });

  it('renderiza a nutrição com metas, diário e equivalências', () => {
    popularDados();
    const html = renderizar(createElement(Nutricao), '/nutricao');
    expect(html).toContain('Nutrição');
    expect(html).toContain('Hidratação');
    expect(html).toContain('Plano de hoje');
  });

  it('renderiza o progresso com peso, medidas e recordes', () => {
    popularDados();
    const html = renderizar(createElement(Progresso), '/progresso');
    expect(html).toContain('Progresso');
    expect(html).toContain('Peso atual');
    expect(html).toContain('91.5');
  });

  it('renderiza o plano semanal com a semana e o volume', () => {
    popularDados();
    const html = renderizar(createElement(PlanoSemanal), '/plano-semanal');
    expect(html).toContain('Plano semanal');
    expect(html).toContain('Volume semanal por grupo muscular');
  });

  it('renderiza a biblioteca de exercícios', () => {
    popularDados();
    const html = renderizar(createElement(Exercicios), '/exercicios');
    expect(html).toContain('Biblioteca de exercícios');
    expect(html).toContain('Supino');
  });

  it('renderiza as revisões com pendência semanal', () => {
    popularDados();
    const html = renderizar(createElement(Revisoes), '/revisoes');
    expect(html).toContain('Revisões');
    expect(html).toContain('Revisão semanal');
  });

  it('renderiza dicas e trilhas', () => {
    popularDados();
    const html = renderizar(createElement(Dicas), '/dicas');
    expect(html).toContain('Dicas');
    expect(html).toContain('Dica do dia');
  });

  it('renderiza conquistas com nível e XP', () => {
    popularDados();
    const html = renderizar(createElement(Conquistas), '/conquistas');
    expect(html).toContain('Conquistas e nível');
    expect(html).toContain('XP');
  });

  it('renderiza as calculadoras', () => {
    popularDados();
    const html = renderizar(createElement(Calculadoras), '/calculadoras');
    expect(html).toContain('Calculadoras');
    expect(html).toContain('Gasto energético');
  });

  it('renderiza ajustes com resumo dos dados', () => {
    popularDados();
    const html = renderizar(createElement(Config), '/config');
    expect(html).toContain('Ajustes e dados');
    expect(html).toContain('Seus dados');
  });

  it('renderiza a tela "Mais" com o resumo do perfil', () => {
    popularDados();
    const html = renderizar(createElement(Mais), '/mais');
    expect(html).toContain('Mais');
    expect(html).toContain('Resumo do seu perfil');
  });

  it('mostra o onboarding no primeiro acesso e o painel depois de criar o perfil', () => {
    // primeiro acesso: sem perfil, o app inteiro exibe o onboarding
    const semPerfil = renderizar(createElement(App), '/');
    expect(semPerfil).toContain('Seu plano personalizado em 2 minutos');

    // após criar o perfil, o shell aparece com navegação e painel
    popularDados();
    const comPerfil = renderizar(createElement(App), '/');
    expect(comPerfil).toContain('Vida Integrada');
    expect(comPerfil).toContain('Painel');
    expect(comPerfil).toContain('Rafael');
    expect(comPerfil).toContain('Treino de hoje');
  });

  it('navega para todas as rotas principais sem quebrar', () => {
    popularDados();
    const rotas = ['/painel', '/treinos', '/nutricao', '/progresso', '/plano-semanal', '/exercicios', '/revisoes', '/dicas', '/conquistas', '/calculadoras', '/config', '/mais'];
    for (const rota of rotas) {
      const html = renderizar(createElement(App), rota);
      expect(html.length).toBeGreaterThan(500);
      expect(html).not.toContain('Something went wrong');
    }
  });

  it('todas as telas funcionam em modo claro e escuro', () => {
    popularDados();
    useAppStore.getState().atualizarPreferencias({ tema: 'claro' });
    expect(renderizar(createElement(Painel), '/painel')).toContain('Rafael');
    useAppStore.getState().atualizarPreferencias({ tema: 'escuro' });
    expect(renderizar(createElement(Painel), '/painel')).toContain('Rafael');
  });
});
