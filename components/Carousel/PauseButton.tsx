import { Pause, Play } from 'lucide-react';

// Ferma o riavvia lo scorrimento automatico di un carosello.
export default function PauseButton({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <div className="mt-3 flex justify-center">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-primary transition-colors hover:border-primary"
        aria-label={paused ? 'Avvia lo scorrimento automatico' : 'Ferma lo scorrimento automatico'}
      >
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
