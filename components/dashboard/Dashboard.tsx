import { FloatingActionButton } from './FloatingActionButton';
import { ProgressRing } from './ProgressRing';
import { VitalsWidget } from './VitalsWidget';

const progressMetrics = [
  { label: 'Atividade', value: 72, max: 100 },
  { label: 'Nutrição', value: 65, max: 100 },
  { label: 'Mindfulness', value: 81, max: 100 }
];

export function Dashboard() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="mb-6">
        <p className="text-sm uppercase tracking-[0.2em] text-cyanAccent">Vida Integrada</p>
        <h1 className="mt-2 font-outfit text-3xl font-semibold text-white sm:text-4xl">Dashboard Principal</h1>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {progressMetrics.map((metric) => (
          <ProgressRing key={metric.label} {...metric} />
        ))}
      </section>

      <div className="mt-5">
        <VitalsWidget />
      </div>

      <FloatingActionButton />
    </main>
  );
}
