import { Plus } from 'lucide-react';

export function FloatingActionButton() {
  return (
    <button
      type="button"
      className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-cyanAccent text-petro shadow-lg shadow-cyanAccent/30 transition hover:scale-105"
      aria-label="Ação rápida"
    >
      <Plus />
    </button>
  );
}
