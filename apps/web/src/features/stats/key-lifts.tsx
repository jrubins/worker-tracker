import type { KeyLift } from '@app/shared';
import { Link } from '@tanstack/react-router';
import { TrendingUp } from 'lucide-react';
import { cn } from 'cn';
import { EmptyState } from '@/components/empty-state';
import { Sparkline } from '@/components/sparkline';
import { formatLoad, formatNumber, formatShortDate } from '@/lib/format';

/** "+19 lb", "−4 lb", "No change" */
const describeChange = (changeLb: number) =>
  changeLb === 0
    ? 'No change'
    : `${changeLb > 0 ? '+' : '−'}${formatNumber(Math.abs(changeLb))} lb`;

/** The most-trained lifts: estimated 1RM now, its trend over 12 weeks, and any stall. */
export function KeyLifts({ lifts }: { lifts: readonly KeyLift[] }) {
  if (lifts.length === 0) {
    return (
      <EmptyState icon={<TrendingUp />} title="No trends yet.">
        Lifts you train in at least two sessions show up here with their estimated 1RM trend.
      </EmptyState>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {lifts.map((lift) => {
        const first = lift.points[0];
        return (
          <li key={lift.exerciseId}>
            <Link
              to="/exercises/$exerciseId"
              params={{ exerciseId: String(lift.exerciseId) }}
              className="bg-card hover:border-primary/40 flex h-full flex-col gap-2 rounded-xl border p-3 transition-colors sm:p-4"
            >
              <span className="text-muted-foreground truncate text-xs font-semibold tracking-wide uppercase">
                {lift.exerciseName}
              </span>
              <span className="flex items-baseline gap-1">
                <span className="font-display text-3xl leading-none font-semibold">
                  {formatNumber(lift.e1rmLb)}
                </span>
                <span className="text-muted-foreground text-xs">lb e1RM</span>
              </span>
              <Sparkline
                values={lift.points.map((point) => point.e1rmLb)}
                className={cn('h-7 w-full', lift.stalled && 'opacity-50 grayscale')}
              />
              <span
                className={cn(
                  'text-xs font-semibold',
                  lift.stalled
                    ? 'text-highlight'
                    : lift.changeLb > 0
                      ? 'text-primary'
                      : 'text-muted-foreground',
                )}
              >
                {lift.stalled ? 'Stalled' : describeChange(lift.changeLb)}
                {first ? (
                  <span className="text-muted-foreground font-normal">
                    {' '}
                    · since {formatShortDate(first.date)}
                  </span>
                ) : null}
              </span>
              <span className="text-muted-foreground text-xs">
                Top set{' '}
                <span className="text-foreground tabular-nums">
                  {formatLoad(lift.topSet.weightLb, lift.loadType)} × {lift.topSet.reps}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
