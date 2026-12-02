import type { Dashboard, KeyLift, Overview, WorkoutSet } from '@app/shared';

/** Sample data for stories and tests. */
const set = (
  id: number,
  fields: Partial<WorkoutSet> & Pick<WorkoutSet, 'exerciseId' | 'exerciseName'>,
): WorkoutSet => ({
  id,
  position: id,
  loadType: 'total',
  setType: 'working',
  superset: null,
  weightLb: null,
  reps: null,
  durationSeconds: null,
  rpe: null,
  notes: null,
  loadLb: null,
  volumeLb: 0,
  e1rmLb: null,
  ...fields,
});

const press = {
  exerciseId: 1,
  exerciseName: 'Seated DB Shoulder Press',
  loadType: 'per_hand',
} as const;
const row = { exerciseId: 2, exerciseName: 'Chest-supported Row', loadType: 'per_hand' } as const;
const pulldown = { exerciseId: 3, exerciseName: 'Lat Pulldown' } as const;

const plan = { targetRpe: null, notes: null } as const;

export const sampleNextUp: NonNullable<Overview['nextUp']> = {
  routine: { id: 4, name: 'Upper A', version: 2, notes: null },
  lastDone: '2026-11-26',
  exercises: [
    {
      ...press,
      ...plan,
      position: 0,
      targetSets: 4,
      targetReps: '8',
      superset: 'A',
      last: {
        workoutId: 31,
        date: '2026-11-26',
        sets: [8, 8, 8, 8].map((reps, i) => set(i + 1, { ...press, weightLb: 40, reps })),
      },
    },
    {
      ...row,
      ...plan,
      position: 1,
      targetSets: 3,
      targetReps: '12',
      superset: 'A',
      last: {
        workoutId: 31,
        date: '2026-11-26',
        sets: [12, 12, 11].map((reps, i) => set(i + 5, { ...row, weightLb: 50, reps })),
      },
    },
    {
      ...pulldown,
      ...plan,
      position: 2,
      targetSets: 3,
      targetReps: '8-10',
      superset: null,
      last: {
        workoutId: 28,
        date: '2026-11-19',
        sets: [
          set(9, { ...pulldown, setType: 'warmup', weightLb: 90, reps: 10 }),
          set(10, { ...pulldown, weightLb: 140, reps: 10 }),
          set(11, { ...pulldown, weightLb: 150, reps: 8 }),
        ],
      },
    },
    {
      exerciseId: 5,
      exerciseName: 'Cable Lateral Raise',
      ...plan,
      position: 3,
      targetSets: 2,
      targetReps: '15',
      superset: null,
      last: null,
    },
  ],
};

const lift = (
  exerciseId: number,
  exerciseName: string,
  values: number[],
  topSet: KeyLift['topSet'],
  extra: Partial<KeyLift> = {},
): KeyLift => {
  const dates = [
    '2026-09-10',
    '2026-09-24',
    '2026-10-08',
    '2026-10-22',
    '2026-11-05',
    '2026-11-19',
    '2026-11-26',
  ];
  const points = values.map((e1rmLb, i) => ({ date: dates[i] ?? '2026-11-26', e1rmLb }));
  return {
    exerciseId,
    exerciseName,
    loadType: 'total',
    points,
    e1rmLb: values.at(-1) ?? 0,
    changeLb: (values.at(-1) ?? 0) - (values[0] ?? 0),
    topSet,
    stalled: false,
    ...extra,
  };
};

export const sampleKeyLifts: KeyLift[] = [
  lift(10, 'Bench Press', [215, 218, 221, 224, 226, 230, 234], { weightLb: 185, reps: 8 }),
  lift(11, 'Squat', [270, 276, 281, 285, 290, 292, 296], { weightLb: 245, reps: 6 }),
  lift(
    1,
    'Seated DB Shoulder Press',
    [48, 50, 51, 51, 50, 51, 51],
    { weightLb: 40, reps: 8 },
    {
      loadType: 'per_hand',
      stalled: true,
    },
  ),
  lift(
    12,
    'Weighted Pull-up',
    [214, 216, 219, 223, 225, 228],
    { weightLb: 25, reps: 5 },
    {
      loadType: 'bodyweight_plus',
    },
  ),
];

export const sampleAttention: Overview['attention'] = [
  { kind: 'new_exercises', names: ['Chest supported row', 'Cable lat raise'] },
  {
    kind: 'routine_overdue',
    routineId: 6,
    routineName: 'Full Body',
    lastDone: '2026-11-13',
    days: 19,
  },
  { kind: 'stalled', exerciseId: 1, exerciseName: 'Seated DB Shoulder Press', sessions: 4 },
];

export const sampleWeek: Overview['thisWeek'] = {
  weekStart: '2026-11-30',
  sessions: [{ workoutId: 33, date: '2026-11-30', routineName: 'Lower' }],
};

export const sampleDashboard: Dashboard = {
  today: '2026-12-02',
  weekly: {
    streakWeeks: 3,
    weeks: [38_500, 41_200, 0, 36_900, 44_100, 45_600, 47_300, 9_130].map((volumeLb, i) => ({
      weekStart:
        [
          '2026-10-12',
          '2026-10-19',
          '2026-10-26',
          '2026-11-02',
          '2026-11-09',
          '2026-11-16',
          '2026-11-23',
          '2026-11-30',
        ][i] ?? '2026-11-30',
      sessions: volumeLb ? 3 : 0,
      workingSets: Math.round(volumeLb / 1000),
      volumeLb,
    })),
  },
  recentPrs: [],
};
