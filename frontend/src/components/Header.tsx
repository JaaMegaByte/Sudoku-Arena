import { Link, useNavigate } from 'react-router-dom';

interface HeaderProps {
  onExit?: () => void;
  showNav?: boolean;
}

export default function Header({ onExit, showNav = true }: HeaderProps) {
  const navigate = useNavigate();

  if (!showNav) {
    return (
      <header className="flex items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => (onExit ? onExit() : navigate('/'))}
          className="text-sm font-medium text-ink-soft hover:text-ink transition-colors"
        >
          ← Exit
        </button>
      </header>
    );
  }

  return (
    <header className="flex items-center justify-between px-4 py-4 sm:px-6 border-b border-line">
      <Link to="/" className="text-lg font-extrabold tracking-tight">
        Sudoku <span className="text-purple">Arena</span>
      </Link>
      <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-ink-soft">
        <Link to="/solo" className="hover:text-ink transition-colors">Play</Link>
        <Link to="/multiplayer" className="hover:text-ink transition-colors">Multiplayer</Link>
      </nav>
    </header>
  );
}
