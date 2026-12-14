import { motion, useReducedMotion } from 'framer-motion';
import { Award, Flame, Minus, Play, Plus, Sparkles, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DifficultyStars } from '../components/DifficultyStars';
import { ProgressRing } from '../components/ProgressRing';
import { useProblems } from '../hooks/useProblems';
import { useDsaStore } from '../store/useDsaStore';
import type { Problem } from '../types/dsa';
import {
  calculateStreaks,
  formatReadableDate,
  getDailyMotivation,
  getGreeting,
  getTodayKey,
} from '../utils/dateUtils';
import { calculateTotalXp, getLevelInfo } from '../utils/xpUtils';

export function Dashboard({
  onStartFocus,
}: {
  onStartFocus: (problem: Problem) => void;
}) {
  const problems = useProblems();
  const activityLog = useDsaStore((s) => s.activityLog);
  const dailyGoal = useDsaStore((s) => s.settings.dailyGoal);
  const setDailyGoal = useDsaStore((s) => s.setDailyGoal);
  const shouldReduceMotion = useReducedMotion();

  const todayKey = getTodayKey();
  const solvedToday = activityLog[todayKey] ?? 0;
  const remainingToday = Math.max(0, dailyGoal - solvedToday);

  const { totalDone, nextProblem, levelInfo } = useMemo(() => {
    let done = 0;
    let next: Problem | null = null;
    for (const p of problems) {
      if (p.status === 'Done') {
        done++;
      } else if (!next) {
        next = p;
      }
    }
    const xp = calculateTotalXp(problems);
    return {
      totalDone: done,
      nextProblem: next,
      levelInfo: getLevelInfo(xp),
    };
  }, [problems]);

  const { currentStreak, longestStreak } = useMemo(
    () => calculateStreaks(activityLog),
    [activityLog]
  );

  return (
    <div className="space-y-6 w-full max-w-full">
      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-[var(--muted)]">
            {formatReadableDate()}
          </p>
          <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
            {getGreeting()}.{' '}
            {remainingToday === 0 ? (
              'Daily goal complete.'
            ) : (
              <>
                <span className="font-black tabular-nums">{remainingToday}</span>{' '}
                problem{remainingToday === 1 ? '' : 's'} to go.
              </>
            )}
          </h2>
        </div>

        {/* XP Level Pill */}
        <div className="glass-card glass-card-sm px-4 py-2.5 flex items-center gap-3 self-start sm:self-auto shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--today)] text-[#0B1D2E] shrink-0">
            <Trophy className="h-4 w-4" strokeWidth={1.85} />
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <span>Lv.{levelInfo.level} {levelInfo.title}</span>
              <span className="text-[var(--accent)] tabular-nums">{levelInfo.xp} XP</span>
            </div>
            <div className="mt-1 h-1.5 w-28 rounded-full bg-[var(--inner)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[minmax(140px,auto)]">
        {/* Big Progress Ring (2x2) */}
        <div className="glass-card min-w-0 max-w-full md:col-span-2 md:row-span-2 p-6 flex flex-col sm:flex-row items-center justify-center gap-6">
          <ProgressRing completed={totalDone} total={problems.length} size={168} strokeWidth={10} />
          <div className="space-y-1.5 text-center sm:text-left min-w-0">
            <p className="text-sm text-[var(--muted)]">Universe progress</p>
            <h3 className="text-xl font-bold text-[var(--text)] tabular-nums">
              {totalDone} of {problems.length} solved
            </h3>
            <p className="text-sm text-[var(--muted)] max-w-[240px]">
              {problems.length - totalDone} challenges remaining across 9 phases.
            </p>
          </div>
        </div>

        {/* Next-Up Problem + Start Button (2x1) */}
        <div className="glass-card min-w-0 max-w-full md:col-span-2 p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--today)]">Next up</span>
            {nextProblem && <DifficultyStars level={nextProblem.difficulty} />}
          </div>
          {nextProblem ? (
            <div className="flex items-center justify-between gap-4 min-w-0">
              <div className="min-w-0 flex-1">
                <h3
                  title={nextProblem.name}
                  className="text-base sm:text-lg font-bold text-[var(--text)] line-clamp-2"
                >
                  {nextProblem.name}
                </h3>
                <p className="text-sm text-[var(--muted)] truncate mt-0.5">
                  #{nextProblem.srNo} · {nextProblem.topic}
                </p>
              </div>
              <motion.button
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                onClick={() => onStartFocus(nextProblem)}
                className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--today)] text-[#0B1D2E] text-sm font-bold"
              >
                <Play className="h-4 w-4 fill-current" strokeWidth={1.85} /> Start
              </motion.button>
            </div>
          ) : (
            <p className="text-sm font-semibold text-[var(--accent)]">
              All 502 problems completed!
            </p>
          )}
        </div>

        {/* Streak Tile (1x1) */}
        <div className="glass-card glass-card-sm min-w-0 max-w-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">Streak</span>
            <motion.div
              animate={
                shouldReduceMotion || currentStreak === 0
                  ? undefined
                  : { scale: [1, 1.12, 1] }
              }
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="text-[var(--today)]"
            >
              <Flame className="h-5 w-5 fill-current" strokeWidth={1.85} />
            </motion.div>
          </div>
          <div className="flex items-baseline gap-1.5 my-1">
            <AnimatedCounter
              value={currentStreak}
              className="text-3xl font-extrabold tabular-nums text-[var(--text)]"
            />
            <span className="text-sm text-[var(--muted)]">days</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
            <Award className="h-4 w-4 text-[var(--today)] shrink-0" strokeWidth={1.85} />
            <span>Best: {longestStreak}d</span>
          </div>
        </div>

        {/* Today's Goal Segmented Tile (1x1) */}
        <div className="glass-card glass-card-sm min-w-0 max-w-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-[var(--muted)]">Daily goal</span>
            <div className="flex items-center gap-1 rounded-full bg-[var(--inner)] px-1.5 py-0.5">
              <button
                onClick={() => setDailyGoal(dailyGoal - 1)}
                className="p-0.5 text-[var(--text)] hover:text-[var(--accent)]"
                aria-label="Decrease goal"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={1.85} />
              </button>
              <span className="text-sm font-bold tabular-nums px-1 text-[var(--text)]">{dailyGoal}</span>
              <button
                onClick={() => setDailyGoal(dailyGoal + 1)}
                className="p-0.5 text-[var(--text)] hover:text-[var(--accent)]"
                aria-label="Increase goal"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.85} />
              </button>
            </div>
          </div>
          <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">
            {solvedToday}{' '}
            <span className="text-sm font-normal text-[var(--muted)]">/ {dailyGoal}</span>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: Math.min(dailyGoal, 8) }).map((_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 rounded-full"
                style={{
                  backgroundColor: i < solvedToday ? 'var(--accent)' : 'var(--inner)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Activity Heatmap (3x1) */}
        <div className="glass-card min-w-0 max-w-full md:col-span-3 p-6">
          <h3 className="text-base font-bold text-[var(--text)] mb-3">
            6-month activity
          </h3>
          <ActivityHeatmap activityLog={activityLog} />
        </div>

        {/* Motivational Quote (1x1) */}
        <div className="glass-card glass-card-sm min-w-0 max-w-full p-6 flex flex-col justify-between gap-3">
          <Sparkles className="h-5 w-5 text-[var(--accent)] shrink-0" strokeWidth={1.85} />
          <p className="text-sm font-medium text-[var(--text)] leading-relaxed">
            &ldquo;{getDailyMotivation()}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
