import { useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Apple,
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarRange,
  ChevronRight,
  ClipboardCheck,
  Dumbbell,
  Flame,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { juntarClasses } from '@/components/ui';
import { useAppStore, selecionarNivel } from '@/store/useAppStore';
import { calcularSequencia } from '@/lib/estatisticas';
import { gerarInsights } from '@/lib/coach';
import { useLembretes } from '@/hooks/useLembretes';

export interface ItemNav {
  rota: string;
  nome: string;
  icone: ReactNode;
  descricao: string;
  principal?: boolean;
}

export const ITENS_NAV: ItemNav[] = [
  { rota: '/painel', nome: 'Painel', icone: <LayoutDashboard size={20} />, descricao: 'Visão do dia, insights e destaques', principal: true },
  { rota: '/treinos', nome: 'Treinos', icone: <Dumbbell size={20} />, descricao: 'Sessões do plano e registro de séries', principal: true },
  { rota: '/nutricao', nome: 'Nutrição', icone: <Apple size={20} />, descricao: 'Metas, plano alimentar e diário', principal: true },
  { rota: '/progresso', nome: 'Progresso', icone: <BarChart3 size={20} />, descricao: 'Peso, medidas, fotos e recordes', principal: true },
  { rota: '/mais', nome: 'Mais', icone: <Menu size={20} />, descricao: 'Revisões, dicas, calculadoras e ajustes', principal: true },
];

export const ITENS_EXTRA: ItemNav[] = [
  { rota: '/plano-semanal', nome: 'Plano semanal', icone: <CalendarRange size={20} />, descricao: 'Periodização, volume e cardio da semana' },
  { rota: '/exercicios', nome: 'Biblioteca de exercícios', icone: <Dumbbell size={20} />, descricao: 'Execução, dicas e variações' },
  { rota: '/revisoes', nome: 'Revisões semanal e mensal', icone: <ClipboardCheck size={20} />, descricao: 'Ajustes de calorias, volume e metas' },
  { rota: '/dicas', nome: 'Dicas por objetivo', icone: <BookOpen size={20} />, descricao: 'Emagrecimento, hipertrofia, sono e mais' },
  { rota: '/conquistas', nome: 'Conquistas e nível', icone: <Trophy size={20} />, descricao: 'XP, medalhas e sequências' },
  { rota: '/calculadoras', nome: 'Calculadoras', icone: <Calculator size={20} />, descricao: 'IMC, % de gordura, 1RM, água e calorias' },
  { rota: '/config', nome: 'Ajustes e dados', icone: <Settings size={20} />, descricao: 'Perfil, preferências, backup e privacidade' },
];

function Logotipo({ compacto }: { compacto?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-2xl botao-primario">
        <Dumbbell size={18} />
      </span>
      {!compacto && (
        <span className="leading-tight">
          <span className="block text-sm font-bold tracking-tight">Vida Integrada</span>
          <span className="block text-[10px] texto-fraco">Treino · Nutrição · Progresso</span>
        </span>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const local = useLocation();
  const navegar = useNavigate();
  const estado = useAppStore();
  const nivel = selecionarNivel(estado);
  const insights = gerarInsights(estado, estado.plano, estado.metas);
  const pendentes = insights.filter((i) => i.prioridade >= 70).length;
  const sequencia = estado.perfil ? calcularSequencia(estado.sessoes, estado.perfil) : null;
  useLembretes();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl">
      {/* Navegação lateral (desktop) */}
      <aside className="sem-impressao sticky top-0 hidden h-screen w-72 shrink-0 flex-col gap-5 border-r p-5 lg:flex" style={{ borderColor: 'var(--borda)' }}>
        <Logotipo />
        <nav className="flex flex-col gap-1">
          {ITENS_NAV.filter((i) => i.rota !== '/mais').map((item) => (
            <NavLink
              key={item.rota}
              to={item.rota}
              className={({ isActive }) =>
                juntarClasses(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition',
                  isActive ? 'bg-brand-500/15 text-brand-200' : 'texto-suave hover:bg-[var(--superficie)]',
                )
              }
            >
              {item.icone}
              {item.nome}
            </NavLink>
          ))}
        </nav>
        <div className="h-px" style={{ background: 'var(--borda)' }} />
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {ITENS_EXTRA.map((item) => (
            <NavLink
              key={item.rota}
              to={item.rota}
              className={({ isActive }) =>
                juntarClasses(
                  'flex items-start gap-3 rounded-2xl px-3 py-2.5 text-sm transition',
                  isActive ? 'bg-brand-500/15 text-brand-200' : 'texto-suave hover:bg-[var(--superficie)]',
                )
              }
            >
              <span className="mt-0.5">{item.icone}</span>
              <span className="leading-tight">
                <span className="block font-medium">{item.nome}</span>
                <span className="block text-[11px] texto-fraco">{item.descricao}</span>
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="superficie rounded-2xl p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Nível {nivel.nivel}</span>
            <span className="numero texto-fraco">{nivel.xp} XP</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--superficie-forte)]">
            <div className="h-full rounded-full" style={{ width: `${nivel.progressoPct}%`, background: 'linear-gradient(90deg,#12d486,#27d986)' }} />
          </div>
          <p className="mt-2 text-[11px] texto-fraco">{nivel.tituloNivel}</p>
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="flex min-h-screen w-full flex-col">
        <header className="sem-impressao vidro sticky top-0 z-30 flex items-center justify-between gap-3 border-b px-4 py-3 lg:px-8" style={{ borderColor: 'var(--borda)' }}>
          <div className="lg:hidden">
            <Logotipo />
          </div>
          <div className="hidden lg:block">
            <p className="text-xs texto-fraco">Olá, {estado.perfil?.nome?.split(' ')[0] ?? 'atleta'}</p>
            <p className="text-sm font-semibold">{ITENS_EXTRA.concat(ITENS_NAV).find((i) => i.rota === local.pathname)?.nome ?? 'Painel'}</p>
          </div>
          <div className="flex items-center gap-2">
            {sequencia && sequencia.semanasConsecutivas > 0 ? (
              <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
                <Flame size={13} />
                {sequencia.semanasConsecutivas} sem.
              </span>
            ) : null}
            <span className="flex items-center gap-1 rounded-full superficie px-2.5 py-1.5 text-[11px] font-semibold texto-suave">
              <Sparkles size={13} />
              {nivel.nivel}
            </span>
            <button
              type="button"
              onClick={() => navegar('/revisoes')}
              className="relative grid h-9 w-9 place-items-center rounded-2xl superficie"
              aria-label="Insights e revisões"
            >
              <Award size={16} className="texto-suave" />
              {pendentes > 0 ? <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-black">{pendentes}</span> : null}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-28 lg:px-8 lg:pb-10">{children}</main>
      </div>

      {/* Navegação inferior (mobile) */}
      <nav className="sem-impressao vidro fixed bottom-0 left-0 right-0 z-40 flex border-t pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ borderColor: 'var(--borda)' }}>
        {ITENS_NAV.map((item) =>
          item.rota === '/mais' ? (
            <button
              key={item.rota}
              type="button"
              onClick={() => setMenuAberto(true)}
              className="flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-medium texto-suave"
            >
              {item.icone}
              {item.nome}
            </button>
          ) : (
            <NavLink
              key={item.rota}
              to={item.rota}
              className={({ isActive }) =>
                juntarClasses('flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-medium transition', isActive ? 'text-brand-300' : 'texto-suave')
              }
            >
              {item.icone}
              {item.nome}
            </NavLink>
          ),
        )}
      </nav>

      {menuAberto ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuAberto(false)} />
          <div className="vidro surgir absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-3xl border p-5" style={{ borderColor: 'var(--borda)' }}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold">Mais no Vida Integrada</h2>
              <button type="button" onClick={() => setMenuAberto(false)} className="rounded-full superficie p-2 texto-suave" aria-label="Fechar menu">
                <X size={16} />
              </button>
            </div>
            <div className="grid gap-2">
              {ITENS_EXTRA.map((item) => (
                <button
                  key={item.rota}
                  type="button"
                  onClick={() => {
                    setMenuAberto(false);
                    navegar(item.rota);
                  }}
                  className="flex items-center gap-3 rounded-2xl superficie px-3 py-3 text-left"
                >
                  <span className="text-brand-300">{item.icone}</span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{item.nome}</span>
                    <span className="block text-[11px] texto-fraco">{item.descricao}</span>
                  </span>
                  <ChevronRight size={16} className="texto-fraco" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
