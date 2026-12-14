import { Star } from 'lucide-react';
import type { ProblemStatus, RevisitStatus } from '../types/dsa';

const DIFFICULTY_COLORS: Record<number, string> = {
  1: 'text-emerald-500 dark:text-emerald-400',
  2: 'text-lime-500 dark:text-lime-400',
  3: 'text-yellow-500 dark:text-yellow-400',
  4: 'text-orange-500 dark:text-orange-400',
  5: 'text-rose-500 dark:text-rose-400',
};

export function DifficultyStars({ level }: { level: 1 | 2 | 3 | 4 | 5 }) {
  const colorClass = DIFFICULTY_COLORS[level] ?? DIFFICULTY_COLORS[1];
  return (
    <div className={`inline-flex items-center gap-0.5 ${colorClass}`} title={`Difficulty ${level}/5`}>
      {[1, 2, 3, 4, 5].map((idx) => (
        <Star
          key={idx}
          className={`h-3.5 w-3.5 ${idx <= level ? 'fill-current' : 'opacity-20'}`}
        />
      ))}
    </div>
  );
}

export function StatusChip({ status }: { status: ProblemStatus }) {
  const styles: Record<ProblemStatus, string> = {
    'Not Attempted': 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400',
    "Tried (couldn't think of logic)": 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
    "Logic Done (couldn't code)": 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
    'Code Done (but has error)': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20',
    Done: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25',
  };

  const shortLabel: Record<ProblemStatus, string> = {
    'Not Attempted': 'Not Attempted',
    "Tried (couldn't think of logic)": 'Tried',
    "Logic Done (couldn't code)": 'Logic Done',
    'Code Done (but has error)': 'Code Error',
    Done: 'Done',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${styles[status]}`}>
      {shortLabel[status]}
    </span>
  );
}

export function RevisitChip({ revisit }: { revisit: RevisitStatus }) {
  if (revisit === 'No Revisit Required') return null;

  const style =
    revisit === 'Revisit'
      ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25'
      : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20';

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${style}`}>
      {revisit}
    </span>
  );
}
