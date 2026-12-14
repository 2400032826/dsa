import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
  StickyNote,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DifficultyStars,
  RevisitChip,
  StatusChip,
} from '../components/DifficultyStars';
import { ProblemDrawer } from '../components/ProblemDrawer';
import { useProblems } from '../hooks/useProblems';
import { REVISIT_OPTIONS, STATUS_OPTIONS } from '../store/useDsaStore';
import type { Problem } from '../types/dsa';
import { resolveProblemLink } from '../utils/parseTsv';

type SortOption = 'sheet' | 'diff-asc' | 'diff-desc' | 'name';

export function ProblemExplorer() {
  const problems = useProblems();
  const shouldReduceMotion = useReducedMotion();

  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [revisitFilter, setRevisitFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('sheet');

  const [openPhases, setOpenPhases] = useState<Record<string, boolean>>({});
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});
  const [openSubtopics, setOpenSubtopics] = useState<Record<string, boolean>>({});
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  const selectedProblem = useMemo(
    () => problems.find((p) => p.id === selectedProblemId) ?? null,
    [problems, selectedProblemId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.topic.toLowerCase().includes(q) &&
        !p.subtopic.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (revisitFilter !== 'all' && p.revisit !== revisitFilter) return false;
      return true;
    });

    if (sortBy === 'diff-asc') {
      return [...list].sort((a, b) => a.difficulty - b.difficulty || a.srNo - b.srNo);
    }
    if (sortBy === 'diff-desc') {
      return [...list].sort((a, b) => b.difficulty - a.difficulty || a.srNo - b.srNo);
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [problems, search, diffFilter, statusFilter, revisitFilter, sortBy]);

  // Group into Phase -> Topic -> Subtopic
  const grouped = useMemo(() => {
    const phases = new Map<
      string,
      Map<string, Map<string, Problem[]>>
    >();

    for (const p of filtered) {
      if (!phases.has(p.phase)) phases.set(p.phase, new Map());
      const topicMap = phases.get(p.phase)!;
      if (!topicMap.has(p.topic)) topicMap.set(p.topic, new Map());
      const subMap = topicMap.get(p.topic)!;
      if (!subMap.has(p.subtopic)) subMap.set(p.subtopic, []);
      subMap.get(p.subtopic)!.push(p);
    }

    return phases;
  }, [filtered]);

  const isFiltering =
    search.trim() !== '' ||
    diffFilter !== 'all' ||
    statusFilter !== 'all' ||
    revisitFilter !== 'all';

  const togglePhase = (phase: string) =>
    setOpenPhases((prev) => ({ ...prev, [phase]: !(prev[phase] ?? isFiltering) }));

  const toggleTopic = (key: string) =>
    setOpenTopics((prev) => ({ ...prev, [key]: !(prev[key] ?? isFiltering) }));

  const toggleSubtopic = (key: string) =>
    setOpenSubtopics((prev) => ({ ...prev, [key]: !(prev[key] ?? isFiltering) }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Problem Explorer
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Browse all {problems.length} problems. Click any row to edit status, notes, or link.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems, topics, or subtopics..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <select
            value={diffFilter}
            onChange={(e) =>
              setDiffFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="all" className="bg-white dark:bg-[#161624]">All Difficulties</option>
            {[1, 2, 3, 4, 5].map((d) => (
              <option key={d} value={d} className="bg-white dark:bg-[#161624]">
                {d} Star{d > 1 ? 's' : ''}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="all" className="bg-white dark:bg-[#161624]">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="bg-white dark:bg-[#161624]">
                {s}
              </option>
            ))}
          </select>

          <select
            value={revisitFilter}
            onChange={(e) => setRevisitFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="all" className="bg-white dark:bg-[#161624]">All Revisit</option>
            {REVISIT_OPTIONS.map((r) => (
              <option key={r} value={r} className="bg-white dark:bg-[#161624]">
                {r}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="sheet" className="bg-white dark:bg-[#161624]">Sort: Sheet Order</option>
            <option value="diff-asc" className="bg-white dark:bg-[#161624]">Sort: Easy → Hard</option>
            <option value="diff-desc" className="bg-white dark:bg-[#161624]">Sort: Hard → Easy</option>
            <option value="name" className="bg-white dark:bg-[#161624]">Sort: Name A–Z</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
        Showing {filtered.length} of {problems.length} problems
      </div>

      {/* Phase Accordions */}
      <div className="space-y-4">
        {Array.from(grouped.entries()).map(([phase, topicMap]) => {
          const isPhaseOpen = openPhases[phase] ?? isFiltering;
          let phaseTotal = 0;
          let phaseDone = 0;
          topicMap.forEach((subMap) =>
            subMap.forEach((list) => {
              phaseTotal += list.length;
              phaseDone += list.filter((p) => p.status === 'Done').length;
            })
          );

          return (
            <div key={phase} className="glass-card rounded-2xl overflow-hidden">
              <button
                onClick={() => togglePhase(phase)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-100/50 dark:hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isPhaseOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-indigo-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {phase}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                  {phaseDone}/{phaseTotal}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isPhaseOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden border-t border-slate-200/70 dark:border-white/[0.06]"
                  >
                    <div className="p-3 sm:p-4 space-y-3">
                      {Array.from(topicMap.entries()).map(([topic, subMap]) => {
                        const topicKey = `${phase}::${topic}`;
                        const isTopicOpen = openTopics[topicKey] ?? isFiltering;

                        return (
                          <div
                            key={topicKey}
                            className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.02] overflow-hidden"
                          >
                            <button
                              onClick={() => toggleTopic(topicKey)}
                              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
                            >
                              <div className="flex items-center gap-2.5">
                                {isTopicOpen ? (
                                  <ChevronDown className="h-4 w-4 text-violet-500" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-slate-400" />
                                )}
                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                  {topic}
                                </span>
                              </div>
                            </button>

                            <AnimatePresence initial={false}>
                              {isTopicOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                                  className="overflow-hidden border-t border-slate-200/60 dark:border-white/[0.05] px-3 py-2 space-y-2"
                                >
                                  {Array.from(subMap.entries()).map(([subtopic, list]) => {
                                    const subKey = `${topicKey}::${subtopic}`;
                                    const isSubOpen = openSubtopics[subKey] ?? true;

                                    return (
                                      <div key={subKey} className="space-y-1.5">
                                        <button
                                          onClick={() => toggleSubtopic(subKey)}
                                          className="flex items-center gap-2 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                          {isSubOpen ? (
                                            <ChevronDown className="h-3.5 w-3.5" />
                                          ) : (
                                            <ChevronRight className="h-3.5 w-3.5" />
                                          )}
                                          <span>{subtopic}</span>
                                          <span className="text-[11px] font-normal text-slate-400">
                                            ({list.length})
                                          </span>
                                        </button>

                                        {isSubOpen && (
                                          <div className="space-y-1">
                                            {list.map((p) => (
                                              <div
                                                key={p.id}
                                                onClick={() => setSelectedProblemId(p.id)}
                                                className="group flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-white/[0.025] hover:bg-indigo-50/70 dark:hover:bg-white/[0.06] border border-transparent hover:border-indigo-500/20 cursor-pointer transition-all"
                                              >
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                  <span className="text-xs font-mono text-slate-400 w-7 shrink-0">
                                                    {p.srNo}
                                                  </span>
                                                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                                    {p.name}
                                                  </span>
                                                </div>

                                                <div className="flex items-center gap-2.5 shrink-0">
                                                  <DifficultyStars level={p.difficulty} />
                                                  <StatusChip status={p.status} />
                                                  <RevisitChip revisit={p.revisit} />
                                                  {p.notes && (
                                                    <span title="Has notes" className="text-amber-500">
                                                      <StickyNote className="h-3.5 w-3.5" />
                                                    </span>
                                                  )}
                                                  {!p.link && (
                                                    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-slate-200/80 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                                                      no link
                                                    </span>
                                                  )}
                                                  <a
                                                    href={resolveProblemLink(p.link, p.name)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 transition-colors"
                                                    title="Open problem"
                                                  >
                                                    <ExternalLink className="h-3.5 w-3.5" />
                                                  </a>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <ProblemDrawer
        problem={selectedProblem}
        onClose={() => setSelectedProblemId(null)}
      />
    </div>
  );
}
