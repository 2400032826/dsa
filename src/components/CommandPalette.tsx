import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookmarkCheck,
  CheckCircle2,
  Compass,
  LayoutDashboard,
  Moon,
  Orbit,
  Search,
  Settings,
  Sun,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useProblems } from '../hooks/useProblems';
import { useDsaStore } from '../store/useDsaStore';
import type { Problem, TabId } from '../types/dsa';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId) => void;
  onStartFocus: (problem: Problem) => void;
}

interface PaletteItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: typeof LayoutDashboard;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onStartFocus,
}: CommandPaletteProps) {
  const problems = useProblems();
  const theme = useDsaStore((s) => s.settings.theme);
  const toggleTheme = useDsaStore((s) => s.toggleTheme);
  const updateProblem = useDsaStore((s) => s.updateProblem);
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const nextUnsolved = problems.find((p) => p.status !== 'Done');

    const quickActions: PaletteItem[] = [
      {
        id: 'act-today',
        label: "Open Today's Plan",
        sublabel: 'Quick Action',
        icon: Target,
        action: () => {
          onNavigate('today');
          onClose();
        },
      },
      ...(nextUnsolved
        ? [
            {
              id: 'act-mark-next',
              label: `Mark next problem done: ${nextUnsolved.name}`,
              sublabel: 'Quick Action',
              icon: CheckCircle2,
              action: () => {
                updateProblem(nextUnsolved.id, { status: 'Done' });
                onClose();
              },
            },
          ]
        : []),
      {
        id: 'act-theme',
        label: `Toggle theme (${theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'})`,
        sublabel: 'Quick Action',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          toggleTheme();
          onClose();
        },
      },
    ];

    const pages: PaletteItem[] = [
      { id: 'pg-home', label: 'Home', sublabel: 'Page', icon: LayoutDashboard, action: () => { onNavigate('dashboard'); onClose(); } },
      { id: 'pg-journey', label: 'Journey', sublabel: '9 Planets', icon: Orbit, action: () => { onNavigate('journey'); onClose(); } },
      { id: 'pg-today', label: "Today's Plan", sublabel: 'Page', icon: Target, action: () => { onNavigate('today'); onClose(); } },
      { id: 'pg-explorer', label: 'Problem Explorer', sublabel: 'Page', icon: Compass, action: () => { onNavigate('explorer'); onClose(); } },
      { id: 'pg-revisit', label: 'Revisit Queue', sublabel: 'Page', icon: BookmarkCheck, action: () => { onNavigate('revisit'); onClose(); } },
      { id: 'pg-settings', label: 'Settings', sublabel: 'Page', icon: Settings, action: () => { onNavigate('settings'); onClose(); } },
    ];

    const matchingProblems: PaletteItem[] = q
      ? problems
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.topic.toLowerCase().includes(q)
          )
          .slice(0, 8)
          .map((p) => ({
            id: p.id,
            label: p.name,
            sublabel: `#${p.srNo} · ${p.topic}`,
            icon: Compass,
            action: () => {
              onStartFocus(p);
              onClose();
            },
          }))
      : [];

    if (!q) return [...quickActions, ...pages];
    return [...quickActions, ...pages, ...matchingProblems].filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.sublabel ?? '').toLowerCase().includes(q)
    );
  }, [query, problems, theme, toggleTheme, updateProblem, onNavigate, onStartFocus, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, items, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: -8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            className="glass-card fixed left-1/2 top-[15%] z-50 w-[92%] max-w-xl -translate-x-1/2 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-black/[0.08] dark:border-white/[0.1]">
              <Search className="h-4 w-4 text-[var(--accent)] shrink-0" strokeWidth={1.85} />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any problem, page, or quick action..."
                className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <kbd className="hidden sm:inline-block rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {items.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--muted)]">
                  No matching commands or problems.
                </p>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      onClick={item.action}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--bg)]'
                          : 'text-[var(--text)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
                        <span className="text-sm font-medium truncate">
                          {item.label}
                        </span>
                      </div>
                      {item.sublabel && (
                        <span className={`text-xs shrink-0 ${active ? 'opacity-80' : 'text-[var(--muted)]'}`}>
                          {item.sublabel}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
