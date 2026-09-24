import type { CSSProperties, ReactNode } from 'react';
import { useEffect } from 'react';
import { X } from 'lucide-react';

export function juntarClasses(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function Card({
  children,
  className,
  destaque,
  onClick,
  style,
}: {
  children: ReactNode;
  className?: string;
  destaque?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={juntarClasses(
        'rounded-3xl p-4',
        destaque ? 'superficie-forte' : 'superficie',
        onClick && 'cursor-pointer transition active:scale-[0.995]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TituloSecao({ children, acao, icone }: { children: ReactNode; acao?: ReactNode; icone?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide uppercase texto-suave">
        {icone}
        {children}
      </h2>
      {acao}
    </div>
  );
}

type VarianteBotao = 'primario' | 'neutro' | 'fantasma' | 'perigo';

export function Botao({
  children,
  onClick,
  variante = 'primario',
  className,
  disabled,
  tipo = 'button',
  tamanho = 'md',
  icone,
}: {
  children?: ReactNode;
  onClick?: () => void;
  variante?: VarianteBotao;
  className?: string;
  disabled?: boolean;
  tipo?: 'button' | 'submit';
  tamanho?: 'sm' | 'md' | 'lg';
  icone?: ReactNode;
}) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition disabled:opacity-40 disabled:pointer-events-none';
  const tamanhos = { sm: 'px-3 py-2 text-sm', md: 'px-4 py-3 text-sm', lg: 'px-5 py-4 text-base' }[tamanho];
  const variantes: Record<VarianteBotao, string> = {
    primario: 'botao-primario',
    neutro: 'superficie-forte',
    fantasma: 'hover:bg-[var(--superficie)] texto-suave',
    perigo: 'bg-red-500/15 text-red-300 border border-red-500/30',
  };
  return (
    <button type={tipo} onClick={onClick} disabled={disabled} className={juntarClasses(base, tamanhos, variantes[variante], className)}>
      {icone}
      {children}
    </button>
  );
}

export function Chip({
  children,
  ativo,
  onClick,
  className,
}: {
  children: ReactNode;
  ativo?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={juntarClasses(
        'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition',
        ativo ? 'border-brand-400/60 bg-brand-500/20 text-brand-200' : 'borda superficie texto-suave',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Progresso({ valor, max = 100, cor = 'brand', altura = 8 }: { valor: number; max?: number; cor?: string; altura?: number }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0;
  return (
    <div className="w-full overflow-hidden rounded-full bg-[var(--superficie-forte)]" style={{ height: altura }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: cor === 'brand' ? 'linear-gradient(90deg,#12d486,#27d986)' : cor }}
      />
    </div>
  );
}

export function Anel({
  progresso,
  tamanho = 96,
  espessura = 9,
  cor = '#12d486',
  trilha = 'var(--superficie-forte)',
  children,
}: {
  progresso: number;
  tamanho?: number;
  espessura?: number;
  cor?: string;
  trilha?: string;
  children?: ReactNode;
}) {
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const pct = Math.min(100, Math.max(0, progresso));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90">
        <circle cx={tamanho / 2} cy={tamanho / 2} r={raio} fill="none" stroke={trilha} strokeWidth={espessura} />
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          fill="none"
          stroke={cor}
          strokeWidth={espessura}
          strokeLinecap="round"
          strokeDasharray={circunferencia}
          strokeDashoffset={circunferencia - (pct / 100) * circunferencia}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Estatistica({
  rotulo,
  valor,
  unidade,
  cor,
  icone,
  legenda,
}: {
  rotulo: string;
  valor: ReactNode;
  unidade?: string;
  cor?: string;
  icone?: ReactNode;
  legenda?: string;
}) {
  return (
    <div className="superficie rounded-2xl p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase texto-fraco">
        {icone}
        {rotulo}
      </div>
      <div className="numero mt-1 text-xl font-bold" style={cor ? { color: cor } : undefined}>
        {valor}
        {unidade ? <span className="ml-0.5 text-xs font-medium texto-suave">{unidade}</span> : null}
      </div>
      {legenda ? <div className="mt-0.5 text-[11px] texto-fraco">{legenda}</div> : null}
    </div>
  );
}

export function Campo({
  rotulo,
  valor,
  onChange,
  tipo = 'text',
  placeholder,
  sufixo,
  passo,
  min,
  max,
  ajuda,
}: {
  rotulo: string;
  valor: string | number;
  onChange: (valor: string) => void;
  tipo?: 'text' | 'number' | 'date' | 'time';
  placeholder?: string;
  sufixo?: string;
  passo?: number;
  min?: number;
  max?: number;
  ajuda?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium texto-suave">{rotulo}</span>
      <div className="flex items-center gap-2 rounded-2xl superficie px-3 py-2.5">
        <input
          type={tipo}
          value={valor}
          step={passo}
          min={min}
          max={max}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-sm outline-none"
        />
        {sufixo ? <span className="text-xs texto-fraco">{sufixo}</span> : null}
      </div>
      {ajuda ? <span className="mt-1 block text-[11px] texto-fraco">{ajuda}</span> : null}
    </label>
  );
}

export function Seletor<T extends string | number>({
  rotulo,
  valor,
  opcoes,
  onChange,
  ajuda,
}: {
  rotulo: string;
  valor: T;
  opcoes: { valor: T; nome: string; descricao?: string }[];
  onChange: (valor: T) => void;
  ajuda?: string;
}) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium texto-suave">{rotulo}</span>
      <div className="grid gap-2">
        {opcoes.map((opcao) => (
          <button
            key={String(opcao.valor)}
            type="button"
            onClick={() => onChange(opcao.valor)}
            className={juntarClasses(
              'rounded-2xl border px-3 py-2.5 text-left transition',
              valor === opcao.valor ? 'border-brand-400/60 bg-brand-500/15' : 'borda superficie',
            )}
          >
            <span className="block text-sm font-semibold">{opcao.nome}</span>
            {opcao.descricao ? <span className="mt-0.5 block text-[11px] texto-suave">{opcao.descricao}</span> : null}
          </button>
        ))}
      </div>
      {ajuda ? <span className="mt-1 block text-[11px] texto-fraco">{ajuda}</span> : null}
    </div>
  );
}

export function Segmentado<T extends string | number>({
  valor,
  opcoes,
  onChange,
  className,
}: {
  valor: T;
  opcoes: { valor: T; nome: string }[];
  onChange: (valor: T) => void;
  className?: string;
}) {
  return (
    <div className={juntarClasses('flex rounded-2xl superficie p-1', className)}>
      {opcoes.map((opcao) => (
        <button
          key={String(opcao.valor)}
          type="button"
          onClick={() => onChange(opcao.valor)}
          className={juntarClasses(
            'flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition',
            valor === opcao.valor ? 'bg-brand-500/20 text-brand-200' : 'texto-suave',
          )}
        >
          {opcao.nome}
        </button>
      ))}
    </div>
  );
}

export function Alternador({ ativo, onChange, rotulo, descricao }: { ativo: boolean; onChange: (v: boolean) => void; rotulo: string; descricao?: string }) {
  return (
    <button type="button" onClick={() => onChange(!ativo)} className="flex w-full items-center justify-between gap-3 rounded-2xl superficie px-3 py-3 text-left">
      <span>
        <span className="block text-sm font-medium">{rotulo}</span>
        {descricao ? <span className="mt-0.5 block text-[11px] texto-fraco">{descricao}</span> : null}
      </span>
      <span className={juntarClasses('relative h-6 w-11 shrink-0 rounded-full transition', ativo ? 'bg-brand-500' : 'bg-[var(--superficie-forte)]')}>
        <span className={juntarClasses('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all', ativo ? 'left-[22px]' : 'left-0.5')} />
      </span>
    </button>
  );
}

export function Modal({
  aberto,
  onFechar,
  titulo,
  children,
  rodape,
}: {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  children: ReactNode;
  rodape?: ReactNode;
}) {
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [aberto]);

  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onFechar} />
      <div className="vidro surgir relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border p-5 sm:max-w-lg sm:rounded-3xl" style={{ borderColor: 'var(--borda)' }}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-base font-bold">{titulo}</h3>
          <button type="button" onClick={onFechar} className="rounded-full superficie p-2 texto-suave" aria-label="Fechar">
            <X size={16} />
          </button>
        </div>
        {children}
        {rodape ? <div className="mt-5">{rodape}</div> : null}
      </div>
    </div>
  );
}

export function EstadoVazio({ titulo, texto, acao, icone }: { titulo: string; texto: string; acao?: ReactNode; icone?: ReactNode }) {
  return (
    <div className="superficie flex flex-col items-center rounded-3xl p-6 text-center">
      {icone ? <div className="mb-3 text-brand-300">{icone}</div> : null}
      <h3 className="text-sm font-semibold">{titulo}</h3>
      <p className="mt-1 max-w-xs text-xs texto-suave">{texto}</p>
      {acao ? <div className="mt-4">{acao}</div> : null}
    </div>
  );
}

export function Etiqueta({ children, cor = 'brand' }: { children: ReactNode; cor?: 'brand' | 'ambar' | 'azul' | 'violeta' | 'neutro' | 'vermelho' }) {
  const cores: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-200 border-brand-500/30',
    ambar: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
    azul: 'bg-sky-500/15 text-sky-200 border-sky-500/30',
    violeta: 'bg-violet-500/15 text-violet-200 border-violet-500/30',
    vermelho: 'bg-red-500/15 text-red-200 border-red-500/30',
    neutro: 'bg-[var(--superficie-forte)] texto-suave border-transparent',
  };
  return <span className={juntarClasses('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold', cores[cor])}>{children}</span>;
}

export function BarraMacros({
  proteina,
  carbo,
  gordura,
  metaProteina,
  metaCarbo,
  metaGordura,
}: {
  proteina: number;
  carbo: number;
  gordura: number;
  metaProteina: number;
  metaCarbo: number;
  metaGordura: number;
}) {
  const itens = [
    { nome: 'Proteína', valor: proteina, meta: metaProteina, cor: 'var(--color-proteina)' },
    { nome: 'Carboidrato', valor: carbo, meta: metaCarbo, cor: 'var(--color-carbo)' },
    { nome: 'Gordura', valor: gordura, meta: metaGordura, cor: 'var(--color-gordura)' },
  ];
  return (
    <div className="grid gap-2.5">
      {itens.map((item) => {
        const pct = item.meta > 0 ? Math.min(100, (item.valor / item.meta) * 100) : 0;
        return (
          <div key={item.nome}>
            <div className="mb-1 flex items-baseline justify-between text-[11px]">
              <span className="font-medium texto-suave">{item.nome}</span>
              <span className="numero texto-fraco">
                {Math.round(item.valor)} / {Math.round(item.meta)} g
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--superficie-forte)]">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: item.cor }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LinhaLista({
  titulo,
  sub,
  direita,
  onClick,
  icone,
}: {
  titulo: ReactNode;
  sub?: ReactNode;
  direita?: ReactNode;
  onClick?: () => void;
  icone?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={juntarClasses(
        'flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition',
        onClick && 'hover:bg-[var(--superficie)]',
      )}
    >
      {icone ? <span className="shrink-0 text-brand-300">{icone}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{titulo}</span>
        {sub ? <span className="mt-0.5 block text-[11px] texto-suave">{sub}</span> : null}
      </span>
      {direita ? <span className="shrink-0 text-xs texto-suave">{direita}</span> : null}
    </button>
  );
}

export function formatarNumero(valor: number, casas = 0): string {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export function numeroComSinal(valor: number, casas = 1): string {
  const texto = formatarNumero(Math.abs(valor), casas);
  if (Math.abs(valor) < 0.05) return texto;
  return `${valor > 0 ? '+' : '-'}${texto}`;
}
