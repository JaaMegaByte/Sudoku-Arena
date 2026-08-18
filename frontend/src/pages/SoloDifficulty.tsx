import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import type { Difficulty } from '../types';

const DIFFICULTIES: { id: Difficulty; label: string; blurb: string; time: string }[] = [
  { id: 'easy', label: 'Easy', blurb: 'Relaxed puzzle', time: '~5–10 min' },
  { id: 'medium', label: 'Medium', blurb: 'Balanced challenge', time: '~10–15 min' },
  { id: 'hard', label: 'Hard', blurb: 'For experienced players', time: '~15–25 min' },
  { id: 'expert', label: 'Expert', blurb: 'Maximum challenge', time: '25+ min' },
];

export default function SoloDifficulty() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav={false} onExit={() => navigate('/')} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-6">
        <h1 className="text-xl sm:text-2xl font-extrabold">Choose a difficulty</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => navigate(`/solo/play?difficulty=${d.id}`)}
              className="flex flex-col items-start gap-1 p-5 rounded-xl bg-surface border border-line
                hover:border-purple hover:shadow-sm transition-all text-left"
            >
              <span className="text-base font-bold">{d.label}</span>
              <span className="text-sm text-ink-soft">{d.blurb}</span>
              <span className="text-xs text-ink-soft/70">{d.time}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
