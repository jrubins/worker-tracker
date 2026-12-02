import type { AttentionItem } from '@app/shared';
import { Link } from '@tanstack/react-router';
import { CalendarClock, Sparkles, TrendingDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatDate } from '@/lib/format';

const listNames = (names: readonly string[]) =>
  names.length <= 2
    ? names.map((name) => `“${name}”`).join(' and ')
    : `“${names[0]}”, “${names[1]}” and ${names.length - 2} more`;

function Item({ icon, title, children }: { icon: ReactNode; title: ReactNode; children: string }) {
  return (
    <li className="bg-card flex gap-3 rounded-xl border p-3">
      <span
        aria-hidden
        className="bg-highlight/15 text-highlight flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold break-words">{title}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{children}</p>
      </div>
    </li>
  );
}

/** Things worth a look, each with what to ask Claude. Renders nothing when all is well. */
export function AttentionList({ items }: { items: readonly AttentionItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="attention" className="space-y-3">
      <h2 id="attention" className="font-display text-xl font-semibold tracking-wide uppercase">
        Needs attention
      </h2>
      <ul className="grid gap-2 md:grid-cols-2">
        {items.map((item) => {
          switch (item.kind) {
            case 'new_exercises':
              return (
                <Item
                  key="new_exercises"
                  icon={<Sparkles />}
                  title={
                    <Link to="/exercises" className="hover:underline">
                      {item.names.length} new exercise {item.names.length === 1 ? 'name' : 'names'}{' '}
                      to review
                    </Link>
                  }
                >
                  {`${listNames(item.names)}: ask Claude to review new exercises, to merge or keep each one.`}
                </Item>
              );
            case 'routine_overdue':
              return (
                <Item
                  key={`routine-${item.routineId}`}
                  icon={<CalendarClock />}
                  title={
                    <Link
                      to="/routines/$routineId"
                      params={{ routineId: String(item.routineId) }}
                      className="hover:underline"
                    >
                      {item.routineName} skipped for {item.days} days
                    </Link>
                  }
                >
                  {`Last done ${formatDate(item.lastDone)}. Ask Claude to fit it in this week, or to take it out of the rotation.`}
                </Item>
              );
            case 'stalled':
              return (
                <Item
                  key={`stalled-${item.exerciseId}`}
                  icon={<TrendingDown />}
                  title={
                    <Link
                      to="/exercises/$exerciseId"
                      params={{ exerciseId: String(item.exerciseId) }}
                      className="hover:underline"
                    >
                      {item.exerciseName} has stalled
                    </Link>
                  }
                >
                  {`No new best in ${item.sessions} sessions. Ask Claude for a change: a new rep target, a back-off set, or a deload.`}
                </Item>
              );
          }
        })}
      </ul>
    </section>
  );
}
