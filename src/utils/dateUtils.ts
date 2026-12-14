export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const MOTIVATIONAL_LINES = [
  'Consistency beats intensity. One problem at a time.',
  'Every pattern you master today makes tomorrow’s hard problem easy.',
  'Small daily progress compounds into extraordinary skill.',
  'Focus on understanding the why, not memorizing the code.',
  'Calm mind, clean logic, steady streak.',
  'You don’t have to solve them all today—just today’s goal.',
  'Struggling with a problem means your brain is building new pathways.',
];

export function getDailyMotivation(): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return MOTIVATIONAL_LINES[dayOfYear % MOTIVATIONAL_LINES.length];
}

export function calculateStreaks(activityLog: Record<string, number>): {
  currentStreak: number;
  longestStreak: number;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const toKey = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  // Current streak: count backwards from today (or yesterday if today has 0 so far)
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!activityLog[toKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activityLog[toKey(cursor)] && activityLog[toKey(cursor)] > 0) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak across all logged dates
  const activeDates = Object.keys(activityLog)
    .filter((k) => activityLog[k] > 0)
    .sort();

  let longestStreak = 0;
  let run = 0;
  let prevTime: number | null = null;

  for (const dateStr of activeDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const time = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((time - prevTime) / 86400000) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevTime = time;
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}

export interface HeatmapDay {
  date: string;
  count: number;
  label: string;
}

export function getLast6MonthsHeatmap(activityLog: Record<string, number>): HeatmapDay[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Start ~26 weeks ago on a Sunday
  const start = new Date(today);
  start.setDate(start.getDate() - 26 * 7);
  start.setDate(start.getDate() - start.getDay());

  const weeks: HeatmapDay[][] = [];
  const cursor = new Date(start);

  while (cursor <= today) {
    const week: HeatmapDay[] = [];
    for (let i = 0; i < 7; i++) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${d}`;
      const isFuture = cursor > today;
      week.push({
        date: key,
        count: isFuture ? -1 : activityLog[key] ?? 0,
        label: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return weeks;
}

export function getWeeklyChartData(activityLog: Record<string, number>) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const data: { day: string; solved: number; date: string }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dayNum = String(d.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${dayNum}`;
    data.push({
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      solved: activityLog[key] ?? 0,
      date: key,
    });
  }

  return data;
}
