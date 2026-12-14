import { BookmarkCheck, ExternalLink, StickyNote } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DifficultyStars,
  RevisitChip,
  StatusChip,
} from '../components/DifficultyStars';
import { ProblemDrawer } from '../components/ProblemDrawer';
import { useProblems } from '../hooks/useProblems';
import type { Problem } from '../types/dsa';
import { resolveProblemLink } from '../utils/parseTsv';

export function RevisitPage() {
  const problems = useProblems();
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  const revisitProblems = useMemo(
    () =>
      problems.filter(
        (p) => p.revisit === 'Revisit' || p.revisit === 'Can Revisit'
      ),
    [problems]
  );

  const groupedByTopic = useMemo(() => {
    const map = new Map<string, Problem[]>();
    for (const p of revisitProblems) {
      if (!map.has(p.topic)) map.set(p.topic, []);
      map.get(p.topic)!.push(p);
    }
    return Array.from(map.entries());
  }, [revisitProblems]);

  const selectedProblem = useMemo(
    () => problems.find((p) => p.id === selectedProblemId) ?? null,
    [problems, selectedProblemId]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Revisit Queue
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {revisitProblems.length} problem{revisitProblems.length === 1 ? '' : 's'} flagged for revision, grouped by topic.
        </p>
      </div>

      {groupedByTopic.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <BookmarkCheck className="h-8 w-8 text-indigo-400 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Nothing to revisit right now
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Flag any problem as &quot;Revisit&quot; or &quot;Can Revisit&quot; in the Explorer to track it here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByTopic.map(([topic, list]) => (
            <div key={topic} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {topic}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {list.length} problem{list.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="space-y-1.5">
                {list.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProblemId(p.id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[6px] px-3.5 py-3 bg-[#E8EBF0] dark:bg-[#12233A] border-2 border-[#1A2233] dark:border-[#F2F5F8] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-sm font-mono text-slate-600 dark:text-slate-300 w-8 shrink-0">
                        {p.srNo}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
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
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProblemDrawer
        problem={selectedProblem}
        onClose={() => setSelectedProblemId(null)}
      />
    </div>
  );
}
