import { OverviewSchema, RoutineSchema } from '@app/shared';
import { afterAll, describe, expect, it } from 'vitest';
import { addDays, localDate, weekStart } from '../src/lib/training.ts';
import { createTestApp, newUser } from './helpers.ts';

const { app, db } = createTestApp();

afterAll(async () => {
  await db.close();
});

const today = localDate('America/Chicago');
const daysAgo = (days: number) => addDays(today, -days);

type User = Awaited<ReturnType<typeof newUser>>;

const overview = async (user: User) =>
  OverviewSchema.parse((await user.get('/stats/overview').expect(200)).body);

const log = (user: User, body: object) => user.post('/workouts', body).expect(201);

const routine = (user: User, name: string, exercises: object[]) =>
  user.post('/routines', { name, exercises }).expect(200);

describe('training overview', () => {
  it('is empty for a new user', async () => {
    const user = await newUser(app);
    expect(await overview(user)).toEqual({
      today,
      streakWeeks: 0,
      nextUp: null,
      keyLifts: [],
      attention: [],
      thisWeek: { weekStart: weekStart(today), sessions: [] },
    });
  });

  it('suggests the routine after the last one done, with last numbers', async () => {
    const user = await newUser(app);
    await routine(user, 'Push', [{ exercise: 'Bench Press', targetSets: 3, superset: 'A' }]);
    await routine(user, 'Pull', [
      { exercise: 'Barbell Row', targetSets: 3, targetReps: '8' },
      { exercise: 'Face Pull' },
    ]);
    await routine(user, 'Legs', [{ exercise: 'Squat' }]);

    // Nothing done yet: the first routine in the rotation.
    let next = (await overview(user)).nextUp;
    expect(next?.routine.name).toBe('Push');
    expect(next?.lastDone).toBeNull();
    expect(next?.exercises.map((e) => [e.exerciseName, e.superset, e.last])).toEqual([
      ['Bench Press', 'A', null],
    ]);

    // Rows were done in a freestyle session; that's still the last time they were done.
    await log(user, {
      date: daysAgo(5),
      exercises: [{ exercise: 'Barbell Row', sets: [{ weightLb: 135, reps: 8 }] }],
    });
    await log(user, {
      date: daysAgo(3),
      routine: 'Push',
      exercises: [{ exercise: 'Bench Press', sets: [{ weightLb: 185, reps: 5 }] }],
    });
    next = (await overview(user)).nextUp;
    expect(next?.routine.name).toBe('Pull');
    expect(next?.routine.version).toBe(1);
    const [row, facePull] = next?.exercises ?? [];
    expect(row?.targetReps).toBe('8');
    expect(row?.last?.date).toBe(daysAgo(5));
    expect(row?.last?.sets.map((s) => [s.weightLb, s.reps])).toEqual([[135, 8]]);
    expect(facePull?.last).toBeNull();

    // After the last routine, the rotation wraps around.
    await log(user, { date: daysAgo(2), routine: 'Pull', exercises: [] });
    await log(user, { date: daysAgo(1), routine: 'Legs', exercises: [] });
    next = (await overview(user)).nextUp;
    expect(next?.routine.name).toBe('Push');
    expect(next?.lastDone).toBe(daysAgo(3));
  });

  it('follows the most-trained lifts and flags a stall', async () => {
    const user = await newUser(app);
    // Bench: six sessions, the last four bring no new best.
    for (const [index, weightLb] of [200, 210, 205, 205, 200, 210].entries()) {
      await log(user, {
        date: daysAgo(30 - index * 4),
        exercises: [{ exercise: 'Bench Press', sets: [{ weightLb, reps: 5 }] }],
      });
    }
    // Squat: three sessions, going up. Curls: one session (not enough for a trend).
    for (const [index, weightLb] of [225, 235, 245].entries()) {
      await log(user, {
        date: daysAgo(20 - index * 5),
        exercises: [
          { exercise: 'Squat', sets: [{ weightLb, reps: 5 }] },
          ...(index === 0 ? [{ exercise: 'Curl', sets: [{ weightLb: 30, reps: 10 }] }] : []),
        ],
      });
    }
    // Older than 12 weeks: outside the window.
    await log(user, {
      date: daysAgo(100),
      exercises: [{ exercise: 'Squat', sets: [{ weightLb: 315, reps: 5 }] }],
    });

    const { keyLifts, attention } = await overview(user);
    expect(
      keyLifts.map((lift) => [lift.exerciseName, lift.points.length, lift.e1rmLb, lift.stalled]),
    ).toEqual([
      ['Bench Press', 6, 245, true],
      ['Squat', 3, 285.8, false],
    ]);
    expect(keyLifts[1]?.changeLb).toBe(23.3);
    expect(keyLifts[1]?.topSet).toEqual({ weightLb: 245, reps: 5 });
    expect(attention).toContainEqual({
      kind: 'stalled',
      exerciseId: keyLifts[0]?.exerciseId,
      exerciseName: 'Bench Press',
      sessions: 4,
    });
  });

  it('lists new exercise names, skipped routines and this week', async () => {
    const user = await newUser(app);
    await routine(user, 'Upper', [{ exercise: 'Bench Press' }]);
    await routine(user, 'Lower', [{ exercise: 'Squat' }]);
    await log(user, { date: daysAgo(20), routine: 'Upper', exercises: [] });
    await log(user, {
      date: today,
      routine: 'Lower',
      exercises: [{ exercise: 'Zercher Squat', sets: [{ weightLb: 135, reps: 5 }] }],
    });

    const upper = RoutineSchema.array().parse((await user.get('/routines').expect(200)).body);
    const result = await overview(user);
    expect(result.attention).toEqual([
      { kind: 'new_exercises', names: ['Zercher Squat'] },
      {
        kind: 'routine_overdue',
        routineId: upper.find((r) => r.name === 'Upper')?.id,
        routineName: 'Upper',
        lastDone: daysAgo(20),
        days: 20,
      },
    ]);
    expect(result.thisWeek.sessions.map(({ date, routineName }) => [date, routineName])).toEqual([
      [today, 'Lower'],
    ]);
    expect(result.streakWeeks).toBe(1);
  });
});
