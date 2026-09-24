import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/store/useAppStore';
import Onboarding from '@/pages/Onboarding';
import Painel from '@/pages/Painel';

// Rotas carregadas sob demanda: mantém o primeiro carregamento leve
// (importante para PWA, 3G e uso offline depois do cache).
const Treinos = lazy(() => import('@/pages/Treinos'));
const SessaoTreino = lazy(() => import('@/pages/SessaoTreino'));
const Nutricao = lazy(() => import('@/pages/Nutricao'));
const Progresso = lazy(() => import('@/pages/Progresso'));
const PlanoSemanal = lazy(() => import('@/pages/PlanoSemanal'));
const Exercicios = lazy(() => import('@/pages/Exercicios'));
const Revisoes = lazy(() => import('@/pages/Revisoes'));
const Dicas = lazy(() => import('@/pages/Dicas'));
const Conquistas = lazy(() => import('@/pages/Conquistas'));
const Calculadoras = lazy(() => import('@/pages/Calculadoras'));
const Config = lazy(() => import('@/pages/Config'));
const Mais = lazy(() => import('@/pages/Mais'));

function Carregando() {
  return (
    <div className="grid gap-3">
      <div className="superficie h-28 animate-pulse rounded-3xl" />
      <div className="superficie h-40 animate-pulse rounded-3xl" />
      <div className="superficie h-24 animate-pulse rounded-3xl" />
    </div>
  );
}

function RolarParaTopo() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  const tema = useAppStore((s) => s.preferencias.tema);
  const onboardingConcluido = useAppStore((s) => s.onboardingConcluido);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  if (!onboardingConcluido) {
    return (
      <>
        <RolarParaTopo />
        <Routes>
          <Route path="*" element={<Onboarding />} />
        </Routes>
      </>
    );
  }

  return (
    <AppShell>
      <RolarParaTopo />
      <Suspense fallback={<Carregando />}>
      <Routes>
        <Route path="/" element={<Navigate to="/painel" replace />} />
        <Route path="/painel" element={<Painel />} />
        <Route path="/treinos" element={<Treinos />} />
        <Route path="/treino/:diaId" element={<SessaoTreino />} />
        <Route path="/nutricao" element={<Nutricao />} />
        <Route path="/progresso" element={<Progresso />} />
        <Route path="/plano-semanal" element={<PlanoSemanal />} />
        <Route path="/exercicios" element={<Exercicios />} />
        <Route path="/revisoes" element={<Revisoes />} />
        <Route path="/dicas" element={<Dicas />} />
        <Route path="/conquistas" element={<Conquistas />} />
        <Route path="/calculadoras" element={<Calculadoras />} />
        <Route path="/config" element={<Config />} />
        <Route path="/mais" element={<Mais />} />
        <Route path="*" element={<Navigate to="/painel" replace />} />
      </Routes>
      </Suspense>
    </AppShell>
  );
}
