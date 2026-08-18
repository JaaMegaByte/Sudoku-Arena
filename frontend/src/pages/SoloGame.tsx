import { useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Timer from '../components/Timer';
import SudokuBoard from '../components/SudokuBoard';
import NumberPad from '../components/NumberPad';
import { useInterval } from '../hooks/useInterval';
import { useSoloStore, getBestTime, setBestTime } from '../state/soloStore';
import { fetchPuzzle } from '../lib/api';
import type { Difficulty } from '../types';

export default function SoloGame() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const difficulty = (params.get('difficulty') as Difficulty) || 'easy';

  const {
    given, grid, notes, notesMode, selectedIndex, mistakes, mistakeLimit,
    hintsUsed, seconds, isRunning, status, shakeIndex,
    startGame, selectCell, setNotesMode, enterNumber, clearCell, useHint, tick, reset,
  } = useSoloStore();

  useEffect(() => {
    let cancelled = false;
    fetchPuzzle(difficulty).then((puzzle) => {
      if (!cancelled) startGame(difficulty, puzzle.grid, puzzle.solution);
    });
    return () => { cancelled = true; reset(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  useInterval(tick, 1000, isRunning);

  useEffect(() => {
    if (status !== 'won') return;
    const previousBest = getBestTime(difficulty);
    const isPersonalBest = previousBest === null || seconds < previousBest;
    if (isPersonalBest) setBestTime(difficulty, seconds);
    navigate('/solo/result', {
      state: { timeSeconds: seconds, mistakes, hintsUsed, difficulty, isPersonalBest, previousBestSeconds: previousBest },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedIndex === null) return;
    if (e.key >= '1' && e.key <= '9') enterNumber(Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete') clearCell();
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      const row = Math.floor(selectedIndex / 9);
      const col = selectedIndex % 9;
      let next = selectedIndex;
      if (e.key === 'ArrowUp' && row > 0) next = selectedIndex - 9;
      if (e.key === 'ArrowDown' && row < 8) next = selectedIndex + 9;
      if (e.key === 'ArrowLeft' && col > 0) next = selectedIndex - 1;
      if (e.key === 'ArrowRight' && col < 8) next = selectedIndex + 1;
      selectCell(next);
    }
  }, [selectedIndex, enterNumber, clearCell, selectCell]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (given.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ink-soft">
        Creating your puzzle...
      </div>
    );
  }

  if (status === 'lost') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-extrabold text-coral">Out of mistakes</h1>
        <p className="text-ink-soft">You reached the {mistakeLimit}-mistake limit. Give it another go?</p>
        <div className="flex gap-3 mt-2">
          <button onClick={() => navigate(`/solo/play?difficulty=${difficulty}`)} className="px-5 py-2.5 rounded-lg bg-purple text-white font-medium">
            Try Again
          </button>
          <button onClick={() => navigate('/')} className="px-5 py-2.5 rounded-lg bg-surface border border-line font-medium">
            Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <button onClick={() => navigate('/')} className="text-sm font-medium text-ink-soft hover:text-ink transition-colors">
          ← Exit
        </button>
        <span className="text-xs font-bold tracking-wide uppercase text-purple bg-purple-soft px-2.5 py-1 rounded-full">
          {difficulty}
        </span>
        <Timer seconds={seconds} />
      </div>

      <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4 pb-8">
        <SudokuBoard
          given={given}
          grid={grid}
          notes={notes}
          selectedIndex={selectedIndex}
          onSelect={selectCell}
          shakeIndex={shakeIndex}
        />

        <div className="flex items-center gap-4 text-sm text-ink-soft">
          <span>Mistakes: <span className={mistakes > 0 ? 'text-coral font-semibold' : ''}>{mistakes}</span> / {mistakeLimit}</span>
          {hintsUsed > 0 && <span>Hints: {hintsUsed}</span>}
        </div>

        <NumberPad
          grid={grid}
          onNumber={enterNumber}
          onDelete={clearCell}
          notesMode={notesMode}
          onToggleNotes={() => setNotesMode(!notesMode)}
          onHint={useHint}
        />
      </main>
    </div>
  );
}
