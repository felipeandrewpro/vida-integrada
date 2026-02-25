interface ProgressRingProps {
  label: string;
  value: number;
  max: number;
  unit?: string;
}

export function ProgressRing({ label, value, max, unit = '%' }: ProgressRingProps) {
  const percentage = Math.min(100, Math.round((value / max) * 100));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <article className="glass flex flex-col items-center rounded-2xl p-4">
      <svg width="110" height="110" className="-rotate-90">
        <circle cx="55" cy="55" r={radius} className="stroke-white/15" strokeWidth="10" fill="transparent" />
        <circle
          cx="55"
          cy="55"
          r={radius}
          className="stroke-cyanAccent transition-all"
          strokeWidth="10"
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <p className="mt-2 text-lg font-semibold text-white">
        {value}
        {unit}
      </p>
      <p className="text-sm text-slate-200/90">{label}</p>
    </article>
  );
}
