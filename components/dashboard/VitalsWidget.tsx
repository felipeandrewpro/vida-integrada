import { HeartPulse, Footprints, MoonStar } from 'lucide-react';

const vitals = [
  { label: 'Heart Rate', value: '76 bpm', icon: HeartPulse, alert: false },
  { label: 'Passos Hoje', value: '8.460', icon: Footprints, alert: false },
  { label: 'Sono', value: '6h 48m', icon: MoonStar, alert: true }
];

export function VitalsWidget() {
  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="font-outfit text-xl font-semibold text-cyanAccent">Sinais Vitais em Tempo Real</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {vitals.map(({ label, value, icon: Icon, alert }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-slate-950/25 p-3">
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <Icon size={16} className={alert ? 'text-emeraldAlert' : 'text-cyanAccent'} />
              {label}
            </div>
            <p className={`mt-2 text-lg font-semibold ${alert ? 'text-emeraldAlert' : 'text-white'}`}>{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
