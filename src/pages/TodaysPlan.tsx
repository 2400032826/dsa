import confetti from 'canvas-confetti';
import { motion, useReducedMotion } from 'framer-motion';
import { BookmarkCheck, Check, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DifficultyStars, RevisitChip } from '../components/DifficultyStars';
import { ProblemDrawer } from '../components/ProblemDrawer';
import { useProblems } from '../hooks/useProblems';
import { useDsaStore } from '../store/useDsaStore';
import type { Problem } from '../types/dsa';
import { getTodayKey } from '../utils/dateUtils';
import { resolveProblemLink } from '../utils/parseTsv';

export function TodaysPlan() {
  const problems = useProblems();
  const dailyGoal = useDsaStore((s) => s.settings.dailyGoal);
  const activityLog = useDsaStore((s) => s.activityLog);
  const todayPlanIds = useDsaStore((s) => s.todayPlanIds);
  const ensureTodayPlan = useDsaStore((s) => s.ensureTodayPlan);
  const swapTodayProblem = useDsaStore((s) => s.swapTodayProblem);
  const updateProblem = useDsaStore((s) => s.updateProblem);
  const shouldReduceMotion = useReducedMotion();

  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  useEffect(() => {
    ensureTodayPlan();
  }, [ensureTodayPlan, dailyGoal]);

  const problemMap = useMemo(() => {
    const map = new Map<string, Problem>();
    for (const p of problems) map.set(p.id, p);
    return map;
  }, [problems]);

  const todayProblems = useMemo(
    () => todayPlanIds.map((id) => problemMap.get(id)).filter((p): p is Problem => Boolean(p)),
    [todayPlanIds, problemMap]
  );

  const revisionProblems = useMemo(
    () => problems.filter((p) => p.revisit === 'Revisit').slice(0, 2),
    [problems]
  );

  const selectedProblem = selectedProblemId ? problemMap.get(selectedProblemId) ?? null : null;

  const solvedToday = activityLog[getTodayKey()] ?? 0;
  const progressPct = Math.min(100, Math.round((solvedToday / dailyGoal) * 100));

  const handleToggleDone = (p: Problem) => {
    const willBeDone = p.status !== 'Done';
    updateProblem(p.id, { status: willBeDone ? 'Done' : 'Not Attempted' });

    if (willBeDone && !shouldReduceMotion) {
      const nextSolved = solvedToday + 1;
      if (nextSolved >= dailyGoal) {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
        });
      } else {
        confetti({
          particleCount: 28,
          spread: 50,
          origin: { y: 0.7 },
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Today&apos;s Plan
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your focused queue of {dailyGoal} problems for today.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-4 w-4" />
            <span>
              {solvedToday} / {dailyGoal} completed
            </span>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Main Queue */}
      <div className="space-y-3">
        {todayProblems.map((p, idx) => {
          const isDone = p.status === 'Done';
          return (
            <motion.div
              key={p.id}
              layout={!shouldReduceMotion}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25, delay: idx * 0.04 }}
              className={`glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all ${
                isDone ? 'opacity-70' : 'glass-card-hover'
              }`}
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <motion.button
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                  onClick={() => handleToggleDone(p)}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isDone
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-slate-300 dark:border-white/20 hover:border-indigo-500'
                  }`}
                  aria-label={isDone ? 'Mark as not done' : 'Mark as done'}
                >
                  {isDone && <Check className="h-4 w-4 stroke-[3]" />}
                </motion.button>

                <div
                  onClick={() => setSelectedProblemId(p.id)}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>#{p.srNo}</span>
                    <span>•</span>
                    <span className="truncate">{p.topic}</span>
                  </div>
                  <h3
                    className={`text-sm sm:text-base font-semibold truncate ${
                      isDone
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {p.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2.5">
                    <DifficultyStars level={p.difficulty} />
                    <RevisitChip revisit={p.revisit} />
                    {!p.link && (
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-slate-200/80 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                        no link
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.9, rotate: 90 }}
                  onClick={() => swapTodayProblem(idx)}
                  className="p-2 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 transition-colors"
                  title="Swap for another unsolved problem"
                >
                  <RefreshCw className="h-4 w-4" />
                </motion.button>
                <a
                  href={resolveProblemLink(p.link, p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 transition-colors"
                  title="Open problem"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Revision Corner */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <BookmarkCheck className="h-5 w-5 text-violet-500" />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Revision Corner
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Up to 2 problems flagged for Revisit
            </p>
          </div>
        </div>

        {revisionProblems.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            No problems currently marked &quot;Revisit&quot;. Flag any problem in the Explorer to see it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {revisionProblems.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedProblemId(p.id)}
                className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] p-4 cursor-pointer hover:border-violet-500/30 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {p.topic}
                  </span>
                  <DifficultyStars level={p.difficulty} />
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {p.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProblemDrawer
        problem={selectedProblem}
        onClose={() => setSelectedProblemId(null)}
      />
    </div>
  );
}
