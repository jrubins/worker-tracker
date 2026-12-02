import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { sampleNextUp } from './fixtures';
import { NextUpCard } from './next-up-card';

const meta = {
  title: 'Stats/NextUpCard',
  component: NextUpCard,
  args: { nextUp: sampleNextUp, today: '2026-12-02' },
} satisfies Meta<typeof NextUpCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A superset, last numbers per exercise (warm-ups left out), and an exercise never done. */
export const UpperA: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Last done Thu, Nov 26 · 6 days ago')).toBeInTheDocument();
    const superset = canvas.getByRole('listitem', { name: 'Superset A' });
    await expect(within(superset).getByText('40 lb ea × 8, 8, 8, 8')).toBeInTheDocument();
    await expect(canvas.getByText('140 lb × 10, 150 lb × 8')).toBeInTheDocument();
    await expect(canvas.getByText('First time')).toBeInTheDocument();
  },
};

export const NeverDone: Story = {
  args: { nextUp: { ...sampleNextUp, lastDone: null } },
};
