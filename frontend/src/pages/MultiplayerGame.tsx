import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SudokuBoard from '../components/SudokuBoard';
import NumberPad from '../components/NumberPad';
import ProgressBar from '../components/ProgressBar';
import Timer from '../components/Timer';
import { useMultiplayerStore } from '../state/multiplayerStore';
import { formatTime } from '../lib/sudokuHelpers';

export default function MultiplayerGame() {
  const navigate = useNavigate();
  const {
    room, mySocketId, given, grid, selectedIndex, progress, winner, startedAt,
    selectCell, enterNumber, clearCell, leaveRoom,
  } = useMultiplayerStore();

  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!room) { navigate('/multiplayer'); return; }
    if (room.status === 'waiting') navigate('/multiplayer/lobby');
  }, [room, navigate]);

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedIndex === null || winner) return;
    if (e.key >= '1' && e.key <= '9') enterNumber(Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete') clearCell();
  }, [selectedIndex, winner, enterNumber, clearCell]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!room || given.length === 0) {
    return <div className="min-h-screen flex items-center justify-center text-ink-soft">Loading game…</div>;
  }

  const handleRematch = () => {
    leaveRoom();
    navigate('/multiplayer');
  };

  if (winner) {
    const iWon = winner.id === mySocketId;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-4 text-center">
        {iWon ? (
          <>
            <div className="text-5xl">🏆</div>
            <h1 className="text-2xl font-extrabold text-mint">YOU WIN!</h1>
          </>
        ) : (
          <h1 className="text-2xl font-extrabold">Game Over</h1>
        )}
        <p className="text-ink-soft">{iWon ? 'Great solve.' : `${winner.name} finished first.`}</p>
        <div className="flex flex-col gap-1 text-sm">
          <span>Your time: <span className="font-semibold">{formatTime(seconds)}</span></span>
        </div>
        <div className="flex gap-3 mt-2">
          <button onClick={handleRematch} className="px-5 py-2.5 rounded-lg bg-purple text-white font-medium hover:bg-purple-dark transition-colors">
            Play Again
          </button>
          <button onClick={() => { leaveRoom(); navigate('/'); }} className="px-5 py-2.5 rounded-lg bg-surface border border-line font-medium hover:bg-bg transition-colors">
            Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <button onClick={() => { leaveRoom(); navigate('/'); }} className="text-sm font-medium text-ink-soft hover:text-ink transition-colors">
          ← Exit
        </button>
        <span className="text-xs font-bold tracking-wide uppercase text-purple bg-purple-soft px-2.5 py-1 rounded-full capitalize">
          {room.difficulty}
        </span>
        <Timer seconds={seconds} />
      </div>

      <div className="w-full max-w-md mx-auto px-4 flex flex-col gap-1.5 mb-2">
        {room.players.map((p) => (
          <ProgressBar
            key={p.id}
            label={p.name}
            pct={progress[p.id]?.progressPct ?? 0}
            mistakes={progress[p.id]?.mistakes ?? 0}
            isSelf={p.id === mySocketId}
          />
        ))}
      </div>

      <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4 pb-8">
        <SudokuBoard given={given} grid={grid} selectedIndex={selectedIndex} onSelect={selectCell} />
        <NumberPad grid={grid} onNumber={enterNumber} onDelete={clearCell} />
      </main>
    </div>
  );
}
