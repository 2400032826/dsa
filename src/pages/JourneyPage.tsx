import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Rocket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useProblems } from '../hooks/useProblems';
import type { Problem } from '../types/dsa';

const PLANET_PALETTES = [
  'from-indigo-500 to-cyan-400',
  'from-violet-500 to-fuchsia-400',
  'from-cyan-500 to-emerald-400',
  'from-amber-500 to-orange-400',
  'from-rose-500 to-pink-400',
  'from-blue-500 to-indigo-400',
  'from-teal-500 to-lime-400',
  'from-purple-500 to-violet-400',
  'from-sky-500 to-cyan-300',
];

interface TopicMoon {
  topic: string;
  done: number;
  total: number;
  pct: number;
}

interface PhasePlanet {
  phase: string;
  shortTitle: string;
  done: number;
  total: number;
  pct: number;
  topics: TopicMoon[];
  palette: string;
}

export function JourneyPage({
  onStartFocus,
}: {
  onStartFocus: (problem: Problem) => void;
}) {
  const problems = useProblems();
  const shouldReduceMotion = useReducedMotion();
  const [selectedPhase, setSelectedPhase] = useState<string | null>(null);

  const planets = useMemo<PhasePlanet[]>(() => {
    const phaseMap = new Map<string, Problem[]>();
    for (const p of problems) {
      if (!phaseMap.has(p.phase)) phaseMap.set(p.phase, []);
      phaseMap.get(p.phase)!.push(p);
    }

    return Array.from(phaseMap.entries()).map(([phase, list], idx) => {
      const done = list.filter((p) => p.status === 'Done').length;
      const total = list.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

      const topicMap = new Map<string, { done: number; total: number }>();
      for (const p of list) {
        const cur = topicMap.get(p.topic) ?? { done: 0, total: 0 };
        cur.total++;
        if (p.status === 'Done') cur.done++;
        topicMap.set(p.topic, cur);
      }

      const topics: TopicMoon[] = Array.from(topicMap.entries()).map(
        ([topic, stats]) => ({
          topic,
          done: stats.done,
          total: stats.total,
          pct: stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0,
        })
      );

      const shortTitle = phase
        .replace(/^PHASE\s+\d+\s*[:-]\s*/i, '')
        .replace(/HIERARCHIAL/gi, 'HIERARCHICAL');
      return {
        phase,
        shortTitle,
        done,
        total,
        pct,
        topics,
        palette: PLANET_PALETTES[idx % PLANET_PALETTES.length],
      };
    });
  }, [problems]);

  const currentPhaseIdx = useMemo(() => {
    const idx = planets.findIndex((pl) => pl.pct < 100);
    return idx === -1 ? planets.length - 1 : idx;
  }, [planets]);

  const activePlanet = planets.find((pl) => pl.phase === selectedPhase) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Learning Universe
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Travel through 9 planetary phases. Click any planet to explore its topic moons.
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!activePlanet ? (
          <motion.div
            key="galaxy-map"
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.04 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
            className="relative py-6"
          >
            {/* Winding glowing path line */}
            <div className="hidden md:block absolute left-1/2 top-12 bottom-12 w-0.5 -translate-x-1/2 bg-gradient-to-b from-indigo-500/60 via-violet-500/40 to-cyan-500/60 shadow-[0_0_16px_rgba(99,102,241,0.5)]" />

            <div className="space-y-10">
              {planets.map((planet, idx) => {
                const isLeft = idx % 2 === 0;
                const isCompleted = planet.pct === 100;
                const isCurrent = idx === currentPhaseIdx;

                return (
                  <motion.div
                    key={planet.phase}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: shouldReduceMotion ? 0 : idx * 0.05 }}
                    className={`relative flex flex-col md:flex-row items-center gap-6 ${
                      isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Planet Orb */}
                    <div className="md:w-1/2 flex justify-center">
                      <motion.button
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.07 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                        onClick={() => setSelectedPhase(planet.phase)}
                        className={`relative group flex h-28 w-28 items-center justify-center rounded-full border-2 transition-all ${
                          isCompleted
                            ? 'border-[#7AB800]'
                            : isCurrent
                            ? 'border-[#FFC61A]'
                            : 'border-[#1A2233] dark:border-[#F2F5F8] opacity-85 hover:opacity-100'
                        } bg-[#12233A]`}
                      >
                        {/* Fill level */}
                        <div className="absolute inset-0 rounded-full overflow-hidden">
                          <div
                            className={`absolute bottom-0 inset-x-0 bg-gradient-to-t ${planet.palette} opacity-80 transition-all duration-700`}
                            style={{ height: `${Math.max(8, planet.pct)}%` }}
                          />
                        </div>
                        <div className="relative z-10 text-center">
                          <div className="text-xs font-bold text-white/80">
                            P{idx + 1}
                          </div>
                          <div className="text-lg font-extrabold text-white">
                            {planet.pct}%
                          </div>
                        </div>

                        {isCurrent && (
                          <motion.div
                            animate={
                              shouldReduceMotion
                                ? undefined
                                : { y: [-3, 3, -3] }
                            }
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute -top-3 -right-2 flex items-center gap-1 rounded-full bg-indigo-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg"
                          >
                            <Rocket className="h-3 w-3" />
                            <span>Here</span>
                          </motion.div>
                        )}
                      </motion.button>
                    </div>

                    {/* Planet Info Card */}
                    <div className="md:w-1/2 w-full">
                      <div
                        onClick={() => setSelectedPhase(planet.phase)}
                        className="glass-card glass-card-hover rounded-2xl p-5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                            Phase {idx + 1}
                          </span>
                          {isCompleted && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {planet.shortTitle}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                          {planet.done} / {planet.total} problems • {planet.topics.length} topic {planet.topics.length === 1 ? 'moon' : 'moons'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="planet-detail"
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.92 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
            className="space-y-6"
          >
            <button
              onClick={() => setSelectedPhase(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Universe
            </button>

            <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Planet Overview
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {activePlanet.shortTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activePlanet.done} of {activePlanet.total} problems completed ({activePlanet.pct}%)
                </p>
              </div>
              {(() => {
                const nextInPhase = problems.find(
                  (p) => p.phase === activePlanet.phase && p.status !== 'Done'
                );
                if (!nextInPhase) return null;
                return (
                  <button
                    onClick={() => onStartFocus(nextInPhase)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 transition-opacity"
                  >
                    Start Next: {nextInPhase.name}
                  </button>
                );
              })()}
            </div>

            {/* Topic Moons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activePlanet.topics.map((moon, idx) => (
                <motion.div
                  key={moon.topic}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: shouldReduceMotion ? 0 : idx * 0.04 }}
                  className="glass-card rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-full bg-gradient-to-br ${activePlanet.palette} shrink-0 flex items-center justify-center text-[11px] font-bold text-white shadow-md`}
                      >
                        {moon.pct}%
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {moon.topic}
                      </h4>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${activePlanet.palette}`}
                      style={{ width: `${moon.pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {moon.done} / {moon.total} solved
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
