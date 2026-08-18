import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useMultiplayerStore } from '../state/multiplayerStore';
import type { Difficulty } from '../types';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export default function CreateRoom() {
  const navigate = useNavigate();
  const createRoom = useMultiplayerStore((s) => s.createRoom);
  const error = useMultiplayerStore((s) => s.error);

  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    try {
      await createRoom(name.trim() || 'Player', difficulty, maxPlayers);
      navigate('/multiplayer/lobby');
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav={false} onExit={() => navigate('/multiplayer')} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-6">
        <h1 className="text-xl sm:text-2xl font-extrabold">Create Game</h1>

        <div className="w-full max-w-xs flex flex-col gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Your name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a display name"
              maxLength={20}
              className="px-3 py-2.5 rounded-lg border border-line bg-surface focus:border-purple outline-none"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Difficulty</span>
            <div className="flex flex-col gap-1.5">
              {DIFFICULTIES.map((d) => (
                <label key={d} className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-line cursor-pointer capitalize">
                  <input
                    type="radio"
                    name="difficulty"
                    checked={difficulty === d}
                    onChange={() => setDifficulty(d)}
                    className="accent-purple"
                  />
                  {d}
                </label>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Players ({maxPlayers})</span>
            <input
              type="range"
              min={2}
              max={4}
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(Number(e.target.value))}
              className="accent-purple"
            />
          </label>

          {error && <p className="text-coral text-sm">{error}</p>}

          <button
            onClick={handleCreate}
            disabled={loading}
            className="px-5 py-3 rounded-lg bg-purple text-white font-semibold hover:bg-purple-dark transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating…' : 'Create Room'}
          </button>
        </div>
      </main>
    </div>
  );
}
