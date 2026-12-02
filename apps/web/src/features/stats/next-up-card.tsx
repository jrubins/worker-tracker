import type { NextUp, NextUpExercise } from '@app/shared';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Repeat } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { groupPlan, planTarget } from '@/features/routines/plan-groups';
import { daysAgo, formatDate, formatSetsSummary } from '@/lib/format';

function ExerciseRow({ entry, marker }: { entry: NextUpExercise; marker: string }) {
  const target = planTarget(entry);
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span
        aria-hidden
        className="text-muted-foreground font-display w-6 shrink-0 pt-0.5 text-sm font-semibold"
      >
        {marker}
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <Link
          to="/exercises/$exerciseId"
          params={{ exerciseId: String(entry.exerciseId) }}
          className="font-medium break-words hover:underline"
        >
          {entry.exerciseName}
        </Link>
        <p className="text-muted-foreground text-xs">
          {entry.last ? (
            <>
              Last:{' '}
              <span className="text-foreground tabular-nums">
                {formatSetsSummary(entry.last.sets)}
              </span>
            </>
          ) : (
            'First time'
          )}
        </p>
      </div>
      {target ? (
        <span className="bg-secondary rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums">
          {target}
        </span>
      ) : null}
    </div>
  );
}

/** The next routine in the rotation, with what the user did last time on each exercise. */
export function NextUpCard({ nextUp, today }: { nextUp: NextUp; today: string }) {
  const { routine, lastDone, exercises } = nextUp;
  return (
    <section aria-labelledby="next-up-routine" className="bg-card rounded-2xl border">
      <header className="flex flex-wrap items-start gap-3 px-4 pt-4 pb-2 sm:px-5">
        <div className="min-w-0 flex-1 space-y-1">
          <h2
            id="next-up-routine"
            className="font-display text-2xl leading-tight font-semibold tracking-wide uppercase"
          >
            {routine.name}
          </h2>
          <p className="text-muted-foreground text-sm">
            {lastDone
              ? `Last done ${formatDate(lastDone)} · ${daysAgo(lastDone, today)}`
              : 'Not done yet'}
          </p>
        </div>
        <Badge className="bg-primary/15 text-primary">
          v{routine.version} · {exercises.length}{' '}
          {exercises.length === 1 ? 'exercise' : 'exercises'}
        </Badge>
      </header>
      {routine.notes ? (
        <p className="text-muted-foreground px-4 pb-1 text-sm sm:px-5">{routine.notes}</p>
      ) : null}

      <ol className="divide-y px-4 sm:px-5">
        {groupPlan(exercises).map((group, index) => {
          const first = group.entries[0];
          if (!first) return null;
          if (group.superset === null) {
            return (
              <li key={`${first.exerciseId}-${first.position}`}>
                <ExerciseRow entry={first} marker={String(index + 1)} />
              </li>
            );
          }
          return (
            <li key={`superset-${group.superset}`} aria-label={`Superset ${group.superset}`}>
              <div className="border-primary/30 bg-primary/5 my-2 rounded-lg border px-3">
                <p className="text-primary flex items-center gap-1.5 pt-2 text-xs font-semibold tracking-wide uppercase">
                  <Repeat className="size-3.5" aria-hidden />
                  Superset {group.superset}
                </p>
                <div className="divide-primary/15 divide-y">
                  {group.entries.map((entry, position) => (
                    <ExerciseRow
                      key={`${entry.exerciseId}-${entry.position}`}
                      entry={entry}
                      marker={`${group.superset}${position + 1}`}
                    />
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-4 py-3 sm:px-5">
        <Link
          to="/routines/$routineId"
          params={{ routineId: String(routine.id) }}
          className="text-primary flex min-h-11 items-center gap-1 text-sm font-medium hover:underline"
        >
          Open routine <ArrowRight className="size-4" aria-hidden />
        </Link>
        <p className="text-muted-foreground text-xs">
          Tell Claude “starting {routine.name}” to log it as you go.
        </p>
      </footer>
    </section>
  );
}
