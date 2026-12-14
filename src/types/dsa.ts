export type ProblemStatus =
  | 'Not Attempted'
  | "Tried (couldn't think of logic)"
  | "Logic Done (couldn't code)"
  | 'Code Done (but has error)'
  | 'Done';

export type RevisitStatus = 'Revisit' | 'Can Revisit' | 'No Revisit Required';

export interface Problem {
  id: string;
  srNo: number;
  subSrNo: number;
  phase: string;
  topic: string;
  subtopic: string;
  name: string;
  link: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  status: ProblemStatus;
  notes: string;
  revisit: RevisitStatus;
  completedAt?: string; // ISO date string YYYY-MM-DD
}

export interface UserProgressEntry {
  status?: ProblemStatus;
  notes?: string;
  revisit?: RevisitStatus;
  link?: string;
  completedAt?: string;
}

export interface AppSettings {
  dailyGoal: number;
  theme: 'dark' | 'light';
}

export type TabId = 'dashboard' | 'journey' | 'today' | 'explorer' | 'revisit' | 'settings';
