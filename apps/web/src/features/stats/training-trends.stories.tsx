import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleDashboard } from './fixtures';
import { TrainingTrends } from './training-trends';

const meta = {
  title: 'Stats/TrainingTrends',
  component: TrainingTrends,
  args: { dashboard: sampleDashboard },
} satisfies Meta<typeof TrainingTrends>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EightWeeks: Story = {};
