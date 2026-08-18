import type { Grid } from '../types';

interface NumberPadProps {
  grid: Grid;
  onNumber: (value: number) => void;
  onDelete: () => void;
  notesMode?: boolean;
  onToggleNotes?: () => void;
  onHint?: () => void;
  disabled?: boolean;
}

export default function NumberPad({
  grid, onNumber, onDelete, notesMode, onToggleNotes, onHint, disabled,
}: NumberPadProps) {
  const counts = new Array(10).fill(0);
  grid.forEach((v) => { if (v) counts[v] += 1; });

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="grid grid-cols-9 gap-1.5 sm:gap-2">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => {
          const isExhausted = counts[n] >= 9;
          return (
            <button
              key={n}
              disabled={disabled || isExhausted}
              onClick={() => onNumber(n)}
              className={`aspect-square rounded-lg text-lg sm:text-xl font-semibold flex items-center justify-center
                transition-colors border border-line
                ${isExhausted ? 'text-ink-soft/30 bg-bg cursor-default' : 'bg-surface text-ink hover:bg-purple-soft active:bg-purple/20'}`}
            >
              {n}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 mt-3">
        <button
          onClick={onDelete}
          disabled={disabled}
          className="px-4 py-2 rounded-lg text-sm font-medium text-ink-soft bg-surface border border-line hover:bg-bg transition-colors"
        >
          Erase
        </button>
        {onToggleNotes && (
          <button
            onClick={onToggleNotes}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors
              ${notesMode ? 'bg-purple text-white border-purple' : 'bg-surface text-ink-soft border-line hover:bg-bg'}`}
          >
            Notes {notesMode ? 'On' : 'Off'}
          </button>
        )}
        {onHint && (
          <button
            onClick={onHint}
            disabled={disabled}
            className="px-4 py-2 rounded-lg text-sm font-medium text-orange bg-orange-soft border border-transparent hover:bg-orange/20 transition-colors"
          >
            Hint
          </button>
        )}
      </div>
    </div>
  );
}
