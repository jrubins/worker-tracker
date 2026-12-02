import { describe, expect, it } from 'vitest';
import type { WorkoutSet } from '@app/shared';
import {
  dateParts,
  daysAgo,
  describeChange,
  formatCompact,
  formatDate,
  formatLb,
  formatSet,
  formatSetsSummary,
  formatWeekRange,
  weekLabel,
  weekStartOf,
} from './format';

describe('format', () => {
  it('formats weights and sets', () => {
    expect(formatLb(225)).toBe('225 lb');
    expect(formatLb(null)).toBe('BW');
    expect(formatSet({ weightLb: 225, reps: 5, rpe: 8.5 })).toBe('225 lb × 5 @ RPE 8.5');
    expect(formatSet({ weightLb: null, reps: 10, rpe: null })).toBe('BW × 10');
  });

  it('formats load types and timed sets', () => {
    const set = { rpe: null, durationSeconds: null };
    expect(formatSet({ ...set, weightLb: 35, reps: 10, loadType: 'per_hand' })).toBe(
      '35 lb ea × 10',
    );
    expect(formatSet({ ...set, weightLb: 10, reps: 6, loadType: 'bodyweight_plus' })).toBe(
      'BW + 10 lb × 6',
    );
    expect(formatSet({ ...set, weightLb: null, reps: 8, loadType: 'bodyweight_plus' })).toBe(
      'BW × 8',
    );
    expect(formatSet({ ...set, weightLb: null, reps: null, durationSeconds: 90 })).toBe('1:30');
    expect(formatSet({ ...set, weightLb: null, reps: null, durationSeconds: 45 })).toBe('45 s');
    expect(
      formatSet({ ...set, weightLb: 50, reps: null, durationSeconds: 60, loadType: 'per_hand' }),
    ).toBe('50 lb ea · 1:00');
    expect(formatSet({ ...set, weightLb: 25, reps: 5, durationSeconds: 30 })).toBe(
      '25 lb × 5 · 30 s',
    );
  });

  it('formats calendar dates without shifting the day', () => {
    expect(formatDate('2026-11-20', new Date(2026, 0, 1))).toBe('Fri, Nov 20');
    expect(formatDate('2025-01-03', new Date(2026, 0, 1))).toBe('Fri, Jan 3, 2025');
  });

  it('formats week ranges and date blocks', () => {
    expect(formatWeekRange('2026-11-16')).toBe('Nov 16 – 22');
    expect(formatWeekRange('2026-11-30')).toBe('Nov 30 – Dec 6');
    expect(dateParts('2026-11-20')).toEqual({ day: '20', weekday: 'Fri', month: 'Nov' });
    expect(formatCompact(12400)).toBe('12.4K');
  });

  it('describes changes from the previous period', () => {
    expect(describeChange(3, 1)).toEqual({ direction: 'up', text: '+2 vs last week' });
    expect(describeChange(1, 3)).toEqual({ direction: 'down', text: '−2 vs last week' });
    expect(describeChange(2, 2)).toEqual({ direction: 'flat', text: 'Same as last week' });
    expect(describeChange(1080, 1000, { percent: true })).toEqual({
      direction: 'up',
      text: '+8% vs last week',
    });
    expect(describeChange(500, 0, { percent: true })).toBeNull();
  });

  it('finds Monday-start weeks and labels them', () => {
    expect(weekStartOf('2026-11-22')).toBe('2026-11-16'); // Sunday
    expect(weekStartOf('2026-11-16')).toBe('2026-11-16'); // Monday
    const today = new Date(2026, 10, 20);
    expect(weekLabel('2026-11-16', today)).toBe('This week');
    expect(weekLabel('2026-11-09', today)).toBe('Last week');
    expect(weekLabel('2026-11-02', today)).toBe('Week of Nov 2');
  });
});

describe('daysAgo', () => {
  it('counts calendar days', () => {
    expect(daysAgo('2026-12-02', '2026-12-02')).toBe('today');
    expect(daysAgo('2026-12-01', '2026-12-02')).toBe('yesterday');
    expect(daysAgo('2026-11-26', '2026-12-02')).toBe('6 days ago');
  });
});

describe('formatSetsSummary', () => {
  const set = (fields: Partial<WorkoutSet>) => ({
    setType: 'working',
    weightLb: 185,
    reps: 8,
    durationSeconds: null,
    loadType: 'total' as const,
    ...fields,
  });

  it('lists reps once when the weight held, skipping warm-ups', () => {
    expect(
      formatSetsSummary([
        set({ setType: 'warmup', weightLb: 95, reps: 10 }),
        set({}),
        set({}),
        set({ reps: 7 }),
      ]),
    ).toBe('185 lb × 8, 8, 7');
    expect(formatSetsSummary([set({ weightLb: 40, loadType: 'per_hand' })])).toBe('40 lb ea × 8');
  });

  it('lists each set when the weight changed, and times for holds', () => {
    expect(formatSetsSummary([set({}), set({ weightLb: 195, reps: 6 })])).toBe(
      '185 lb × 8, 195 lb × 6',
    );
    expect(formatSetsSummary([set({ weightLb: null, reps: null, durationSeconds: 90 })])).toBe(
      '1:30',
    );
  });
});
