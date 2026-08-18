import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useMultiplayerStore } from '../state/multiplayerStore';

export default function MultiplayerLobby() {
  const navigate = useNavigate();
  const { room, mySocketId, startGame, leaveRoom } = useMultiplayerStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!room) navigate('/multiplayer');
    else if (room.status === 'playing') navigate('/multiplayer/game');
  }, [room, navigate]);

  if (!room) return null;

  const isHost = room.hostSocketId === mySocketId;

  const copyCode = () => {
    navigator.clipboard?.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav={false} onExit={() => { leaveRoom(); navigate('/multiplayer'); }} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-6">
        <div className="text-center">
          <span className="text-xs font-bold tracking-wide uppercase text-purple bg-purple-soft px-2.5 py-1 rounded-full capitalize">
            {room.difficulty}
          </span>
          <div className="text-sm text-ink-soft mt-3">Room Code</div>
          <div className="text-4xl font-extrabold tracking-[0.3em] tabular-nums mt-1">{room.code}</div>
          <button onClick={copyCode} className="text-sm text-purple font-medium mt-2 hover:underline">
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>

        <div className="w-full max-w-xs">
          <div className="text-sm text-ink-soft mb-2">
            Waiting for players… ({room.players.length}/{room.maxPlayers})
          </div>
          <ul className="flex flex-col gap-2">
            {room.players.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-surface border border-line">
                <span className="font-medium">{p.id === mySocketId ? `${p.name} (You)` : p.name}</span>
                {p.id === room.hostSocketId && <span className="text-xs text-orange font-semibold">HOST</span>}
              </li>
            ))}
          </ul>
        </div>

        {isHost ? (
          <button
            onClick={startGame}
            disabled={room.players.length < 2}
            className="px-6 py-3 rounded-lg bg-purple text-white font-semibold hover:bg-purple-dark transition-colors disabled:opacity-50"
          >
            {room.players.length < 2 ? 'Waiting for another player…' : 'Start Game'}
          </button>
        ) : (
          <p className="text-sm text-ink-soft">Waiting for the host to start…</p>
        )}
      </main>
    </div>
  );
}
