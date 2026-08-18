import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

export default function MultiplayerHome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav={false} onExit={() => navigate('/')} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-4">
        <h1 className="text-xl sm:text-2xl font-extrabold mb-2">Multiplayer</h1>
        <div className="w-full max-w-xs flex flex-col gap-3">
          <button
            onClick={() => navigate('/multiplayer/create')}
            className="px-5 py-3.5 rounded-lg bg-purple text-white font-semibold hover:bg-purple-dark transition-colors"
          >
            Create Room
          </button>
          <button
            onClick={() => navigate('/multiplayer/join')}
            className="px-5 py-3.5 rounded-lg bg-surface border border-line font-semibold hover:bg-bg transition-colors"
          >
            Join Room
          </button>
        </div>
      </main>
    </div>
  );
}
