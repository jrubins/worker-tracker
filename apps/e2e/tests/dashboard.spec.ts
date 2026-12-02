import { expect, test } from './fixtures.ts';
import { daysFromToday, logWorkout, saveRoutine } from './helpers.ts';

test('home shows the next routine, key lifts and what needs attention', async ({
  page,
  api,
  capture,
}) => {
  await saveRoutine(api, {
    name: 'Upper',
    exercises: [
      { exercise: 'Bench Press', targetSets: 3, targetReps: '5', superset: 'A' },
      { exercise: 'Barbell Row', targetSets: 3, targetReps: '8', superset: 'A' },
    ],
  });
  await saveRoutine(api, { name: 'Lower', exercises: [{ exercise: 'Squat', targetSets: 3 }] });
  await logWorkout(api, {
    date: daysFromToday(-9),
    routine: 'Upper',
    exercises: [
      {
        exercise: 'Bench Press',
        sets: [
          { weightLb: 185, reps: 5 },
          { weightLb: 185, reps: 4 },
        ],
      },
      { exercise: 'Barbell Row', sets: [{ weightLb: 135, reps: 8 }] },
    ],
  });
  await logWorkout(api, {
    date: daysFromToday(-2),
    routine: 'Upper',
    exercises: [{ exercise: 'Bench Press', sets: [{ weightLb: 195, reps: 5 }] }],
  });
  await logWorkout(api, {
    routine: 'Lower',
    exercises: [
      { exercise: 'Squat', sets: [{ weightLb: 275, reps: 5 }] },
      { exercise: 'Zercher Squat', sets: [{ weightLb: 135, reps: 5 }] },
    ],
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Next up' })).toBeVisible();
  // After Lower comes Upper again, with what was done last time on each exercise.
  const nextUp = page.getByRole('region', { name: 'Upper' });
  await expect(nextUp).toContainText('2 days ago');
  const superset = nextUp.getByRole('listitem', { name: 'Superset A' });
  await expect(superset).toContainText('Last: 195 lb × 5');
  await expect(superset).toContainText('Last: 135 lb × 8');

  // Bench was done twice: a key lift, up 11.7 lb.
  const keyLifts = page.getByRole('region', { name: 'Key lifts' });
  await expect(keyLifts.getByRole('link', { name: /Bench Press/ })).toContainText('+11.7 lb');
  await expect(page.getByRole('link', { name: '1 new exercise name to review' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'This week' })).toBeVisible();
  await capture('home');
});

test('history shows weekly trends and recent records', async ({ page, api, capture }) => {
  await logWorkout(api, {
    date: daysFromToday(-7),
    exercises: [{ exercise: 'Squat', sets: [{ weightLb: 275, reps: 5 }] }],
  });
  await logWorkout(api, {
    exercises: [
      {
        exercise: 'Squat',
        sets: [
          { weightLb: 135, reps: 5, warmup: true },
          { weightLb: 295, reps: 5 },
        ],
      },
    ],
  });

  await page.goto('/history');
  await expect(page.getByText('Volume', { exact: true }).locator('..')).toContainText('1,475 lb');
  await expect(page.getByRole('img', { name: 'Weekly volume' })).toBeVisible();
  await expect(page.getByText('e1RM 344.2 lb')).toBeVisible();
  await capture('history');
});

test('switches between dark and light themes', async ({ page, api, capture }) => {
  await logWorkout(api, {
    exercises: [{ exercise: 'Squat', sets: [{ weightLb: 225, reps: 5 }] }],
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Light' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  // The choice survives a reload.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Next up' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await capture('home-light');
});

test('home is welcoming before anything is logged', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('No routines yet.')).toBeVisible();
  await expect(page.getByText('No trends yet.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Needs attention' })).toHaveCount(0);
});
