import { useMemo } from 'react';
import { getLast6MonthsHeatmap } from '../utils/dateUtils';

interface ActivityHeatmapProps {
  activityLog: Record<string, number>;
}

export function ActivityHeatmap({ activityLog }: ActivityHeatmapProps) {
  const weeks = useMemo(() => getLast6MonthsHeatmap(activityLog), [activityLog]);

  const getCellStyle = (count: number): React.CSSProperties => {
    if (count < 0) return { backgroundColor: 'transparent' };
    if (count === 0) return { backgroundColor: 'var(--inner)' };
    if (count === 1) return { backgroundColor: 'var(--accent)', opacity: 0.25 };
    if (count === 2) return { backgroundColor: 'var(--accent)', opacity: 0.5 };
    if (count <= 4) return { backgroundColor: 'var(--accent)', opacity: 0.75 };
    return { backgroundColor: 'var(--accent)', opacity: 1 };
  };

  return (
    <div className="w-full max-w-full overflow-x-auto pb-1">
      <div className="inline-flex gap-1.5 min-w-max">
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-1.5">
            {week.map((day) => (
              <div
                key={day.date}
                title={
                  day.count < 0
                    ? ''
                    : `${day.count} problem${day.count === 1 ? '' : 's'} on ${day.label}`
                }
                style={getCellStyle(day.count)}
                className="h-3 w-3 rounded-[3px] transition-opacity duration-150"
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-[var(--muted)]">
        <span>Less</span>
        <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: 'var(--inner)' }} />
        <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: 'var(--accent)', opacity: 0.25 }} />
        <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: 'var(--accent)', opacity: 0.5 }} />
        <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: 'var(--accent)', opacity: 0.75 }} />
        <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: 'var(--accent)', opacity: 1 }} />
        <span>More</span>
      </div>
    </div>
  );
}
