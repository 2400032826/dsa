import type { Problem } from '../types/dsa';

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const LEVELS = [
  { minXp: 0, title: 'Rookie' },
  { minXp: 250, title: 'Explorer' },
  { minXp: 750, title: 'Navigator' },
  { minXp: 1500, title: 'Voyager' },
  { minXp: 3000, title: 'Commander' },
  { minXp: 5500, title: 'Starlight' },
  { minXp: 9000, title: 'Legend' },
];

export function getProblemXp(difficulty: number): number {
  return Math.max(1, Math.min(5, difficulty)) * 10;
}

export function calculateTotalXp(problems: Problem[]): number {
  let total = 0;
  for (const p of problems) {
    if (p.status === 'Done') {
      total += getProblemXp(p.difficulty);
    }
  }
  return total;
}

export function getLevelInfo(xp: number): LevelInfo {
  let idx = 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const currentLevelXp = current.minXp;
  const nextLevelXp = next ? next.minXp : current.minXp + 2000;
  const span = nextLevelXp - currentLevelXp;
  const progressPct = next
    ? Math.min(100, Math.round(((xp - currentLevelXp) / span) * 100))
    : 100;

  return {
    level: idx + 1,
    title: current.title,
    xp,
    currentLevelXp,
    nextLevelXp,
    progressPct,
  };
}
