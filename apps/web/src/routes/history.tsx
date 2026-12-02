import { createFileRoute } from '@tanstack/react-router';
import { dashboardQueryOptions } from '@/features/stats/queries';
import { workoutsQueryOptions } from '@/features/workouts/queries';
import { HistoryPage } from '@/pages/history-page';

export const Route = createFileRoute('/history')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(dashboardQueryOptions),
      context.queryClient.ensureQueryData(workoutsQueryOptions),
    ]),
  component: HistoryPage,
});
