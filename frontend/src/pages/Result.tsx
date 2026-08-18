import { useLocation, useNavigate } from 'react-router-dom';
import { formatTime } from '../lib/sudokuHelpers';
import type { SoloResult } from '../types';

export default function Result() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const result = state as SoloResult | undefined;

  if (!result) {
    navigate('/');
    return null;
  }

  const { timeSeconds, mistakes, hintsUsed, difficulty, isPersonalBest, previousBestSeconds } = result;
  const accuracy = Math.max(0, Math.round(100 - mistakes * (100 / 9)));
  const delta = previousBestSeconds !== null ? timeSeconds - previousBestSeconds : 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-6 text-center">
      <div>
        <div className="text-mint text-sm font-bold tracking-widest">✦ SOLVED ✦</div>
        <div className="text-4xl sm:text-5xl font-extrabold tabular-nums mt-2">{formatTime(timeSeconds)}</div>
        {isPersonalBest ? (
          <div className="text-orange font-semibold mt-2">Personal Best! 🎉</div>
        ) : previousBestSeconds !== null ? (
          <div className="text-ink-soft text-sm mt-2">
            Your best {formatTime(previousBestSeconds)} — you were {delta}s slower.
          </div>
        ) : null}
      </div>

      <div className="w-full max-w-xs border-t border-b border-line py-4 flex flex-col gap-2 text-sm">
        <Row label="Difficulty" value={difficulty} />
        <Row label="Mistakes" value={String(mistakes)} />
        <Row label="Hints" value={String(hintsUsed)} />
        <Row label="Accuracy" value={`${accuracy}%`} />
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => navigate(`/solo/play?difficulty=${difficulty}`)}
          className="px-6 py-2.5 rounded-lg bg-purple text-white font-medium hover:bg-purple-dark transition-colors"
        >
          Play Again
        </button>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-lg bg-surface border border-line font-medium hover:bg-bg transition-colors"
        >
          Home
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-soft capitalize">{label}</span>
      <span className="font-semibold capitalize">{value}</span>
    </div>
  );
}
