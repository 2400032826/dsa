import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDsaStore } from '../store/useDsaStore';
import type { Problem, ProblemStatus } from '../types/dsa';
import { resolveProblemLink } from '../utils/parseTsv';
import { getProblemXp } from '../utils/xpUtils';
import { DifficultyStars } from './DifficultyStars';

interface FocusModeProps {
  problem: Problem | null;
  onClose: () => void;
}

const POMODORO_SECONDS = 25 * 60;

const QUICK_STATUSES: { label: string; value: ProblemStatus }[] = [
  { label: 'Tried', value: "Tried (couldn't think of logic)" },
  { label: 'Logic Done', value: "Logic Done (couldn't code)" },
  { label: 'Code Error', value: 'Code Done (but has error)' },
  { label: 'Done', value: 'Done' },
];

export function FocusMode({ problem, onClose }: FocusModeProps) {
  const updateProblem = useDsaStore((s) => s.updateProblem);
  const shouldReduceMotion = useReducedMotion();

  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState('');
  const [xpPop, setXpPop] = useState<number | null>(null);

  useEffect(() => {
    if (problem) {
      setNotes(problem.notes);
      setSecondsLeft(POMODORO_SECONDS);
      setRunning(false);
      setXpPop(null);
    }
  }, [problem?.id]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!problem || notes === problem.notes) return;
    const timer = setTimeout(() => {
      updateProblem(problem.id, { notes });
    }, 300);
    return () => clearTimeout(timer);
  }, [notes, problem, updateProblem]);

  const handleStatus = (status: ProblemStatus) => {
    if (!problem) return;
    updateProblem(problem.id, { status });
    if (status === 'Done') {
      const xp = getProblemXp(problem.difficulty);
      setXpPop(xp);
      if (!shouldReduceMotion) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      }
      setTimeout(() => setXpPop(null), 1800);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const pct = 1 - secondsLeft / POMODORO_SECONDS;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  return (
    <AnimatePresence>
      {problem && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#05050b]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="fixed top-6 right-6 p-2.5 rounded-full bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.12] transition-colors"
            aria-label="Exit Focus Mode"
          >
            <X className="h-5 w-5" />
          </button>

          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl space-y-6 text-center"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-3 text-xs text-indigo-400 font-semibold uppercase tracking-wider">
                <span>#{problem.srNo}</span>
                <span>•</span>
                <span>{problem.topic}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {problem.name}
              </h2>
              <div className="flex items-center justify-center gap-4 pt-1">
                <DifficultyStars level={problem.difficulty} />
                <a
                  href={resolveProblemLink(problem.link, problem.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Open Problem <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Pomodoro Timer Ring */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative inline-flex items-center justify-center">
                <svg width={140} height={140} className="-rotate-90">
                  <circle
                    cx={70}
                    cy={70}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={8}
                  />
                  <circle
                    cx={70}
                    cy={70}
                    r={radius}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - pct)}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-2xl font-mono font-bold text-white">
                  {mins}:{secs}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white transition-colors"
                >
                  {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {running ? 'Pause' : 'Start Timer'}
                </button>
                <button
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(POMODORO_SECONDS);
                  }}
                  className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 transition-colors"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Notes */}
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Jot down your intuition, edge cases, or complexity..."
              className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] p-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none text-left"
            />

            {/* Status Buttons */}
            <div className="relative flex flex-wrap items-center justify-center gap-2.5">
              {QUICK_STATUSES.map((s) => {
                const active = problem.status === s.value;
                return (
                  <button
                    key={s.value}
                    onClick={() => handleStatus(s.value)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? s.value === 'Done'
                          ? 'bg-emerald-500 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                          : 'bg-indigo-500 text-white border-indigo-400'
                        : 'bg-white/[0.05] text-slate-300 border-white/[0.1] hover:bg-white/[0.1]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}

              <AnimatePresence>
                {xpPop !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                    animate={{ opacity: 1, y: -36, scale: 1.1 }}
                    exit={{ opacity: 0, y: -56 }}
                    className="absolute -top-4 right-1/4 px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-extrabold shadow-lg pointer-events-none"
                  >
                    +{xpPop} XP!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
