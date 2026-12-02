import type { Overview } from '@app/shared';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { dateParts } from '@/lib/format';

const isoDay = (weekStart: string, offset: number) => {
  const [year = 1970, month = 1, day = 1] = weekStart.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset));
  return date.toISOString().slice(0, 10);
};

/** Monday to Sunday of this week: trained days are filled and open their workout. */
export function WeekStrip({ week, today }: { week: Overview['thisWeek']; today: string }) {
  const sessions = week.sessions.length;
  return (
    <section aria-labelledby="this-week" className="bg-card space-y-3 rounded-xl border p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="this-week" className="font-display text-lg font-semibold tracking-wide uppercase">
          This week
        </h2>
        <span className="text-muted-foreground text-xs">
          {sessions} {sessions === 1 ? 'session' : 'sessions'}
        </span>
      </div>
      <ol className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }, (_, offset) => {
          const date = isoDay(week.weekStart, offset);
          const { weekday, day } = dateParts(date);
          const workout = week.sessions.find((session) => session.date === date);
          const circle = cn(
            'flex size-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
            workout
              ? 'bg-primary text-primary-foreground'
              : date === today
                ? 'ring-primary text-foreground ring-2'
                : date < today
                  ? 'text-muted-foreground border'
                  : 'text-muted-foreground/70 border border-dashed',
          );
          return (
            <li key={date} className="flex flex-col items-center gap-1.5">
              <span aria-hidden className="text-muted-foreground text-xs font-semibold">
                {weekday.slice(0, 1)}
              </span>
              {workout ? (
                <Link
                  to="/workouts/$workoutId"
                  params={{ workoutId: String(workout.workoutId) }}
                  aria-label={`${weekday} ${day}: ${workout.routineName ?? 'Freestyle'} session`}
                  className={circle}
                >
                  {day}
                </Link>
              ) : (
                <span
                  className={circle}
                  aria-label={`${weekday} ${day}${date === today ? ', today' : ''}: no session`}
                >
                  {day}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
