import type { Dashboard } from '@app/shared';
import { Flame } from 'lucide-react';
import { StatTile } from '@/components/stat-tile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { describeChange, formatNumber } from '@/lib/format';
import { RecentPrs } from './recent-prs';
import { WeeklyVolumeChart } from './weekly-volume-chart';

const EMPTY_WEEK = { sessions: 0, workingSets: 0, volumeLb: 0 };

/** This week against last week, weekly volume over 8 weeks, and recent records. */
export function TrainingTrends({ dashboard }: { dashboard: Dashboard }) {
  const weeks = dashboard.weekly.weeks;
  const thisWeek = weeks.at(-1) ?? EMPTY_WEEK;
  const lastWeek = weeks.at(-2) ?? EMPTY_WEEK;
  const streak = dashboard.weekly.streakWeeks;

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Sessions this week"
          value={String(thisWeek.sessions)}
          change={describeChange(thisWeek.sessions, lastWeek.sessions)}
          trend={weeks.map((week) => week.sessions)}
        />
        <StatTile
          label="Working sets"
          value={String(thisWeek.workingSets)}
          change={describeChange(thisWeek.workingSets, lastWeek.workingSets)}
          trend={weeks.map((week) => week.workingSets)}
        />
        <StatTile
          label="Volume"
          value={formatNumber(thisWeek.volumeLb)}
          unit="lb"
          change={describeChange(thisWeek.volumeLb, lastWeek.volumeLb, { percent: true })}
          trend={weeks.map((week) => week.volumeLb)}
        />
        <StatTile
          label="Streak"
          value={String(streak)}
          unit={streak === 1 ? 'week' : 'weeks'}
          icon={<Flame />}
          change={{ direction: 'flat', text: 'Weeks in a row with a session' }}
        />
      </dl>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>
              <h2>Weekly volume</h2>
            </CardTitle>
            <CardDescription>Working sets only, last 8 weeks.</CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklyVolumeChart weeks={weeks} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <h2>Recent records</h2>
            </CardTitle>
            <CardDescription>New best estimated 1RMs in the last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentPrs prs={dashboard.recentPrs} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
