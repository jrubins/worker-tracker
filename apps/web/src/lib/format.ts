/** Display helpers. Weights are pounds; dates are calendar dates (YYYY-MM-DD). */
import type { LoadType } from '@app/shared';

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export const formatLb = (value: number | null) =>
  value === null ? 'BW' : `${number.format(value)} lb`;

export const formatNumber = (value: number) => number.format(value);

/** "45 s", "1:30", "5:00" */
export function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** How a weight reads for its load type: "225 lb", "35 lb ea", "BW + 10 lb", "BW". */
export function formatLoad(weightLb: number | null, loadType: LoadType = 'total') {
  if (weightLb === null || (loadType === 'bodyweight_plus' && weightLb === 0)) return 'BW';
  const lb = `${number.format(weightLb)} lb`;
  if (loadType === 'per_hand') return `${lb} ea`;
  if (loadType === 'bodyweight_plus') return `BW + ${lb}`;
  return lb;
}

/** "225 lb × 5 @ RPE 8", "35 lb ea × 10", "BW + 10 lb × 6", "1:30", "50 lb ea · 1:00" */
export function formatSet(set: {
  weightLb: number | null;
  reps: number | null;
  durationSeconds?: number | null;
  rpe: number | null;
  loadType?: LoadType;
}) {
  const duration = set.durationSeconds ?? null;
  // A hold with no weight reads as just its time ("1:30"), not "BW · 1:30".
  const load =
    set.reps === null && set.weightLb === null ? null : formatLoad(set.weightLb, set.loadType);
  const amount = [
    set.reps === null ? null : `× ${set.reps}`,
    duration === null ? null : formatDuration(duration),
  ].filter((part) => part !== null);
  const text = [load, amount.join(' · ')]
    .filter(Boolean)
    .join(load && set.reps !== null ? ' ' : ' · ');
  return `${text}${set.rpe === null ? '' : ` @ RPE ${number.format(set.rpe)}`}`;
}

/** A calendar date read as local midnight, so it never shifts a day across time zones. */
const asLocalDate = (date: string) => {
  const [year = 1970, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** "Fri, Nov 20" (adds the year when it isn't this year). */
export function formatDate(date: string, today: Date = new Date()) {
  const d = asLocalDate(date);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' }),
  });
}

/** "Nov 16" for week labels. */
export const formatShortDate = (date: string) =>
  asLocalDate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

/** "12.4K" for chart axes. */
export const formatCompact = (value: number) => compact.format(value);

/** "Nov 17 – 23", or "Nov 28 – Dec 4" across months. */
export function formatWeekRange(weekStart: string) {
  const start = asLocalDate(weekStart);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' });
  return start.getMonth() === end.getMonth()
    ? `${month(start)} ${start.getDate()} – ${end.getDate()}`
    : `${month(start)} ${start.getDate()} – ${month(end)} ${end.getDate()}`;
}

/** Day of month and short weekday, for date blocks: { day: '20', weekday: 'Fri', month: 'Nov' }. */
export function dateParts(date: string) {
  const d = asLocalDate(date);
  return {
    day: String(d.getDate()),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
  };
}

export type Change = { direction: 'up' | 'down' | 'flat'; text: string };

/** Compares this period with the last: "+2 vs last week", or "+8% vs last week" with `percent`. */
export function describeChange(
  current: number,
  previous: number,
  { percent = false, period = 'last week' } = {},
): Change | null {
  if (percent && previous === 0) return null;
  const diff = current - previous;
  if (diff === 0) return { direction: 'flat', text: `Same as ${period}` };
  const amount = percent
    ? `${Math.round((Math.abs(diff) / previous) * 100)}%`
    : `${Math.abs(diff)}`;
  return {
    direction: diff > 0 ? 'up' : 'down',
    text: `${diff > 0 ? '+' : '−'}${amount} vs ${period}`,
  };
}

const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The Monday (YYYY-MM-DD) of the week a calendar date falls in. Weeks start Monday. */
export function weekStartOf(date: string) {
  const d = asLocalDate(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDate(d);
}

/** "This week", "Last week" or "Week of Nov 2", relative to `today`. */
export function weekLabel(weekStart: string, today: Date = new Date()) {
  const current = weekStartOf(isoDate(today));
  if (weekStart === current) return 'This week';
  const previous = asLocalDate(current);
  previous.setDate(previous.getDate() - 7);
  if (weekStart === isoDate(previous)) return 'Last week';
  return `Week of ${formatShortDate(weekStart)}`;
}

/** "today", "yesterday", "6 days ago", from one calendar date to another. */
export function daysAgo(date: string, today: string) {
  const days = Math.round(
    (asLocalDate(today).getTime() - asLocalDate(date).getTime()) / 86_400_000,
  );
  if (days <= 0) return 'today';
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

/**
 * One line for an exercise's sets in a session, working sets only (all of them when there are
 * none): "185 lb × 8, 8, 7" when the weight held, else each set ("185 lb × 8, 195 lb × 6").
 */
export function formatSetsSummary(
  sets: readonly {
    setType: string;
    weightLb: number | null;
    reps: number | null;
    durationSeconds: number | null;
    loadType: LoadType;
  }[],
) {
  const working = sets.filter((set) => set.setType === 'working');
  const shown = working.length ? working : sets;
  const first = shown[0];
  if (!first) return '';
  const sameLoad = shown.every((set) => set.weightLb === first.weightLb && set.reps !== null);
  if (sameLoad) {
    return `${formatLoad(first.weightLb, first.loadType)} × ${shown.map((set) => set.reps).join(', ')}`;
  }
  return shown.map((set) => formatSet({ ...set, rpe: null })).join(', ');
}
