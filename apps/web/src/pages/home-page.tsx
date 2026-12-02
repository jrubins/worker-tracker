import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Flame, ListChecks } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { AttentionList } from '@/features/stats/attention-list';
import { KeyLifts } from '@/features/stats/key-lifts';
import { NextUpCard } from '@/features/stats/next-up-card';
import { overviewQueryOptions } from '@/features/stats/queries';
import { WeekStrip } from '@/features/stats/week-strip';
import { formatDate } from '@/lib/format';

export function HomePage() {
  const { data } = useSuspenseQuery(overviewQueryOptions);
  const streak = data.streakWeeks;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={formatDate(data.today)} title="Next up">
        {streak > 0 ? (
          <Badge className="bg-highlight/15 text-highlight">
            <Flame />
            {streak}-week streak
          </Badge>
        ) : null}
      </PageHeader>

      {data.nextUp ? (
        <NextUpCard nextUp={data.nextUp} today={data.today} />
      ) : (
        <EmptyState icon={<ListChecks />} title="No routines yet.">
          Ask Claude to save your routines. The next one in your rotation shows up here, with what
          you did last time on each exercise.
        </EmptyState>
      )}

      <AttentionList items={data.attention} />

      <section aria-labelledby="key-lifts" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 id="key-lifts" className="font-display text-xl font-semibold tracking-wide uppercase">
            Key lifts
          </h2>
          <Link
            to="/exercises"
            className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
          >
            All exercises <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <KeyLifts lifts={data.keyLifts} />
      </section>

      <WeekStrip week={data.thisWeek} today={data.today} />
    </div>
  );
}
