interface ProgressBarProps {
  label: string;
  pct: number;
  isSelf?: boolean;
  mistakes?: number;
}

export default function ProgressBar({ label, pct, isSelf, mistakes = 0 }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-2 text-xs sm:text-sm">
      <span className={`w-16 truncate font-medium ${isSelf ? 'text-purple' : 'text-ink-soft'}`}>
        {isSelf ? 'You' : label}
      </span>
      <div className="flex-1 h-2 rounded-full bg-line overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${isSelf ? 'bg-purple' : 'bg-blue'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-right tabular-nums text-ink-soft">{pct}%</span>
      {mistakes > 0 && <span className="text-coral text-xs">✕{mistakes}</span>}
    </div>
  );
}
