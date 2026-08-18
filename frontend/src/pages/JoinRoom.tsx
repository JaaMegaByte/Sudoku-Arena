import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useMultiplayerStore } from '../state/multiplayerStore';

export default function JoinRoom() {
  const navigate = useNavigate();
  const joinRoom = useMultiplayerStore((s) => s.joinRoom);
  const error = useMultiplayerStore((s) => s.error);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (code.length !== 4) return;
    setLoading(true);
    try {
      await joinRoom(code, name.trim() || 'Player');
      navigate('/multiplayer/lobby');
    } catch {
      setLoading(false);
    }
  };

  const errorMessage = error === 'ROOM_NOT_FOUND'
    ? "Couldn't find that room. Check the code and try again."
    : error === 'ROOM_FULL'
    ? 'That room is already full.'
    : error === 'GAME_ALREADY_STARTED'
    ? 'That game has already started.'
    : error;

  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav={false} onExit={() => navigate('/multiplayer')} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-6">
        <h1 className="text-xl sm:text-2xl font-extrabold">Join Room</h1>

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

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Room code</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4821"
              inputMode="numeric"
              className="px-3 py-3 rounded-lg border border-line bg-surface text-center text-2xl tracking-[0.4em] font-bold tabular-nums focus:border-purple outline-none"
            />
          </label>

          {errorMessage && <p className="text-coral text-sm">{errorMessage}</p>}

          <button
            onClick={handleJoin}
            disabled={loading || code.length !== 4}
            className="px-5 py-3 rounded-lg bg-purple text-white font-semibold hover:bg-purple-dark transition-colors disabled:opacity-60"
          >
            {loading ? 'Joining…' : 'Join'}
          </button>
        </div>
      </main>
    </div>
  );
}
