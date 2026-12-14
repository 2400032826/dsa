import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, ExternalLink, Link2, StickyNote, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { REVISIT_OPTIONS, STATUS_OPTIONS, useDsaStore } from '../store/useDsaStore';
import type { Problem, ProblemStatus, RevisitStatus } from '../types/dsa';
import { resolveProblemLink } from '../utils/parseTsv';
import { DifficultyStars } from './DifficultyStars';

interface ProblemDrawerProps {
  problem: Problem | null;
  onClose: () => void;
}

export function ProblemDrawer({ problem, onClose }: ProblemDrawerProps) {
  const updateProblem = useDsaStore((s) => s.updateProblem);
  const shouldReduceMotion = useReducedMotion();

  const [notes, setNotes] = useState('');
  const [link, setLink] = useState('');

  useEffect(() => {
    if (problem) {
      setNotes(problem.notes);
      setLink(problem.link);
    }
  }, [problem]);

  // Autosave notes with small debounce
  useEffect(() => {
    if (!problem) return;
    if (notes === problem.notes) return;
    const timer = setTimeout(() => {
      updateProblem(problem.id, { notes });
    }, 300);
    return () => clearTimeout(timer);
  }, [notes, problem, updateProblem]);

  // Autosave link
  useEffect(() => {
    if (!problem) return;
    if (link === problem.link) return;
    const timer = setTimeout(() => {
      updateProblem(problem.id, { link });
    }, 300);
    return () => clearTimeout(timer);
  }, [link, problem, updateProblem]);

  return (
    <AnimatePresence>
      {problem && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 320, damping: 32 }
            }
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-[#11111b] border-l border-slate-200 dark:border-white/[0.08] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200 dark:border-white/[0.08]">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>#{problem.srNo}</span>
                  <span>•</span>
                  <span className="truncate max-w-[240px]">{problem.topic}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {problem.name}
                </h3>
                <div className="flex items-center gap-3 pt-1">
                  <DifficultyStars level={problem.difficulty} />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {problem.subtopic}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Status */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Status
                </label>
                <select
                  value={problem.status}
                  onChange={(e) =>
                    updateProblem(problem.id, {
                      status: e.target.value as ProblemStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status} className="bg-white dark:bg-[#161624]">
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Revisit */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Revisit Flag
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {REVISIT_OPTIONS.map((opt) => {
                    const active = problem.revisit === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() =>
                          updateProblem(problem.id, { revisit: opt as RevisitStatus })
                        }
                        className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                          active
                            ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        {opt === 'No Revisit Required' ? 'None' : opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Link */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Link2 className="h-3.5 w-3.5" />
                    Problem Link
                  </label>
                  <a
                    href={resolveProblemLink(link, problem.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-400"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="Paste LeetCode / GFG URL (auto-searches LeetCode if empty)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <StickyNote className="h-3.5 w-3.5" />
                    Notes
                  </label>
                  <span className="text-[11px] text-slate-400">Autosaved</span>
                </div>
                <textarea
                  rows={6}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write your approach, time/space complexity, or edge cases..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                />
              </div>

              {/* Completion Date */}
              {problem.completedAt && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-xs text-emerald-600 dark:text-emerald-400">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>
                    Completed on <strong>{problem.completedAt}</strong>
                  </span>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
