import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import rawTsv from '../data/dsa-sheet.txt?raw';
import type {
  AppSettings,
  Problem,
  ProblemStatus,
  RevisitStatus,
  UserProgressEntry,
} from '../types/dsa';
import { getTodayKey } from '../utils/dateUtils';
import { parseDsaTsv } from '../utils/parseTsv';

export const SEED_PROBLEMS: Problem[] = parseDsaTsv(rawTsv);

interface DsaState {
  userProgress: Record<string, UserProgressEntry>;
  activityLog: Record<string, number>;
  settings: AppSettings;
  todayPlanDate: string;
  todayPlanIds: string[];

  updateProblem: (
    id: string,
    patch: Partial<Pick<Problem, 'status' | 'notes' | 'revisit' | 'link'>>
  ) => void;
  setDailyGoal: (goal: number) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  ensureTodayPlan: () => void;
  swapTodayProblem: (index: number) => void;
  resetProgress: () => void;
  importBackup: (data: {
    userProgress?: Record<string, UserProgressEntry>;
    activityLog?: Record<string, number>;
    settings?: Partial<AppSettings>;
  }) => void;
}

export function mergeProblems(
  seed: Problem[],
  progress: Record<string, UserProgressEntry>
): Problem[] {
  return seed.map((p) => {
    const entry = progress[p.id];
    if (!entry) return p;
    return {
      ...p,
      status: entry.status ?? p.status,
      notes: entry.notes ?? p.notes,
      revisit: entry.revisit ?? p.revisit,
      link: entry.link ?? p.link,
      completedAt: entry.completedAt ?? p.completedAt,
    };
  });
}

export const useDsaStore = create<DsaState>()(
  persist(
    (set, get) => ({
      userProgress: {},
      activityLog: {},
      settings: {
        dailyGoal: 3,
        theme: 'dark',
      },
      todayPlanDate: '',
      todayPlanIds: [],

      updateProblem: (id, patch) => {
        const state = get();
        const seedProblem = SEED_PROBLEMS.find((p) => p.id === id);
        if (!seedProblem) return;

        const prevEntry = state.userProgress[id] ?? {};
        const prevStatus: ProblemStatus = prevEntry.status ?? seedProblem.status;
        const prevCompletedAt = prevEntry.completedAt;

        const nextStatus = patch.status ?? prevStatus;
        const nextActivityLog = { ...state.activityLog };
        let nextCompletedAt = prevCompletedAt;

        if (patch.status !== undefined && patch.status !== prevStatus) {
          if (nextStatus === 'Done') {
            const today = getTodayKey();
            nextCompletedAt = today;
            nextActivityLog[today] = (nextActivityLog[today] ?? 0) + 1;
          } else if (prevStatus === 'Done' && prevCompletedAt) {
            nextActivityLog[prevCompletedAt] = Math.max(
              0,
              (nextActivityLog[prevCompletedAt] ?? 1) - 1
            );
            nextCompletedAt = undefined;
          }
        }

        const nextEntry: UserProgressEntry = {
          ...prevEntry,
          ...patch,
          completedAt: nextCompletedAt,
        };

        set({
          userProgress: {
            ...state.userProgress,
            [id]: nextEntry,
          },
          activityLog: nextActivityLog,
        });
      },

      setDailyGoal: (goal) => {
        const clamped = Math.max(1, Math.min(20, goal));
        set((state) => ({
          settings: { ...state.settings, dailyGoal: clamped },
          todayPlanDate: '', // force refresh of today's plan count
        }));
      },

      setTheme: (theme) => {
        set((state) => ({
          settings: { ...state.settings, theme },
        }));
      },

      toggleTheme: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            theme: state.settings.theme === 'dark' ? 'light' : 'dark',
          },
        }));
      },

      ensureTodayPlan: () => {
        const state = get();
        const today = getTodayKey();
        const goal = state.settings.dailyGoal;

        if (state.todayPlanDate === today && state.todayPlanIds.length === goal) {
          return;
        }

        const merged = mergeProblems(SEED_PROBLEMS, state.userProgress);
        const unsolved = merged.filter((p) => p.status !== 'Done');
        const picked = unsolved.slice(0, goal).map((p) => p.id);

        set({
          todayPlanDate: today,
          todayPlanIds: picked,
        });
      },

      swapTodayProblem: (index) => {
        const state = get();
        const merged = mergeProblems(SEED_PROBLEMS, state.userProgress);
        const currentIds = new Set(state.todayPlanIds);
        const candidates = merged.filter(
          (p) => p.status !== 'Done' && !currentIds.has(p.id)
        );
        if (candidates.length === 0) return;

        const randomCandidate =
          candidates[Math.floor(Math.random() * candidates.length)];
        const nextIds = [...state.todayPlanIds];
        nextIds[index] = randomCandidate.id;

        set({ todayPlanIds: nextIds });
      },

      resetProgress: () => {
        set({
          userProgress: {},
          activityLog: {},
          todayPlanDate: '',
          todayPlanIds: [],
        });
      },

      importBackup: (data) => {
        set((state) => ({
          userProgress: data.userProgress ?? state.userProgress,
          activityLog: data.activityLog ?? state.activityLog,
          settings: {
            ...state.settings,
            ...(data.settings ?? {}),
          },
          todayPlanDate: '',
        }));
      },
    }),
    {
      name: 'dsa-flow-storage',
    }
  )
);

export const STATUS_OPTIONS: ProblemStatus[] = [
  'Not Attempted',
  "Tried (couldn't think of logic)",
  "Logic Done (couldn't code)",
  'Code Done (but has error)',
  'Done',
];

export const REVISIT_OPTIONS: RevisitStatus[] = [
  'No Revisit Required',
  'Can Revisit',
  'Revisit',
];
