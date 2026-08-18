import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10 gap-10">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Ready for a puzzle?</h1>
          <p className="text-ink-soft mt-1">Play solo at your own pace, or race friends in real time.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
          <button
            onClick={() => navigate('/solo')}
            className="group flex flex-col items-start gap-2 p-6 rounded-xl bg-surface border border-line
              hover:border-purple hover:shadow-sm transition-all text-left"
          >
            <span className="text-2xl">✏️</span>
            <span className="text-lg font-bold">Solo</span>
            <span className="text-sm text-ink-soft">Pick a difficulty and play at your own pace.</span>
          </button>

          <button
            onClick={() => navigate('/multiplayer')}
            className="group flex flex-col items-start gap-2 p-6 rounded-xl bg-purple text-white
              hover:bg-purple-dark hover:shadow-sm transition-all text-left"
          >
            <span className="text-2xl">⚡</span>
            <span className="text-lg font-bold">Multiplayer</span>
            <span className="text-sm text-white/80">Race 2–4 players on the same puzzle.</span>
          </button>
        </div>
      </main>
    </div>
  );
}
