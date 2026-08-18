import { formatTime } from '../lib/sudokuHelpers';

export default function Timer({ seconds }: { seconds: number }) {
  return (
    <div className="flex items-center gap-1.5 text-orange font-semibold tabular-nums text-base sm:text-lg">
      <span aria-hidden>⏱</span>
      <span aria-label="Elapsed time">{formatTime(seconds)}</span>
    </div>
  );
}
