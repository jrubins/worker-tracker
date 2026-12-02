import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { sampleWeek } from './fixtures';
import { WeekStrip } from './week-strip';

const meta = {
  title: 'Stats/WeekStrip',
  component: WeekStrip,
  args: { week: sampleWeek, today: '2026-12-02' },
} satisfies Meta<typeof WeekStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Monday trained (opens the workout), today Wednesday. */
export const MidWeek: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Mon 30: Lower session' })).toBeInTheDocument();
    await expect(canvas.getByLabelText('Wed 2, today: no session')).toBeInTheDocument();
  },
};
