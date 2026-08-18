import type { Grid } from '../types';
import { relatedCells } from '../lib/sudokuHelpers';

interface SudokuBoardProps {
  given: Grid;
  grid: Grid;
  notes?: Record<number, Set<number>>;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  shakeIndex?: number | null;
}

export default function SudokuBoard({
  given, grid, notes = {}, selectedIndex, onSelect, shakeIndex,
}: SudokuBoardProps) {
  const related = selectedIndex !== null ? relatedCells(selectedIndex, grid) : new Set<number>();
  const selectedValue = selectedIndex !== null ? grid[selectedIndex] : 0;

  return (
    <div
      role="grid"
      aria-label="Sudoku board"
      className="grid grid-cols-9 w-full max-w-[min(92vw,480px)] aspect-square mx-auto
        bg-surface border-2 border-ink rounded-lg overflow-hidden shadow-sm select-none"
    >
      {grid.map((value, i) => {
        const isGiven = given[i] !== 0;
        const isSelected = i === selectedIndex;
        const isRelated = related.has(i) && !isSelected;
        const isSameValue = selectedValue !== 0 && value === selectedValue && !isSelected;
        const isShaking = i === shakeIndex;
        const row = Math.floor(i / 9);
        const col = i % 9;

        const borderClasses = [
          col % 3 === 0 && col !== 0 ? 'border-l-2 border-l-ink' : 'border-l border-l-line',
          row % 3 === 0 && row !== 0 ? 'border-t-2 border-t-ink' : 'border-t border-t-line',
        ].join(' ');

        let bg = 'bg-surface';
        if (isSelected) bg = 'bg-purple';
        else if (isShaking) bg = 'bg-coral-soft';
        else if (isSameValue) bg = 'bg-blue-soft';
        else if (isRelated) bg = 'bg-purple-soft/60';

        const textColor = isSelected
          ? 'text-white'
          : isShaking
          ? 'text-coral'
          : isGiven
          ? 'text-ink'
          : 'text-blue';

        const cellNotes = notes[i];

        return (
          <button
            key={i}
            role="gridcell"
            aria-label={`Row ${row + 1}, column ${col + 1}${value ? `, ${value}` : ', empty'}`}
            aria-selected={isSelected}
            onClick={() => onSelect(i)}
            className={`relative flex items-center justify-center aspect-square ${borderClasses} ${bg}
              ${isShaking ? 'animate-shake' : ''} transition-colors duration-150`}
          >
            {value !== 0 ? (
              <span className={`text-lg sm:text-2xl font-semibold tabular-nums ${textColor} ${isGiven ? 'font-bold' : ''}`}>
                {value}
              </span>
            ) : cellNotes && cellNotes.size > 0 ? (
              <div className="grid grid-cols-3 gap-0 w-full h-full p-0.5">
                {Array.from({ length: 9 }, (_, n) => n + 1).map((n) => (
                  <span key={n} className="flex items-center justify-center text-[8px] sm:text-[10px] text-ink-soft leading-none">
                    {cellNotes.has(n) ? n : ''}
                  </span>
                ))}
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
