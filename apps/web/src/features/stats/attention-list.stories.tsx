import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AttentionList } from './attention-list';
import { sampleAttention } from './fixtures';

const meta = {
  title: 'Stats/AttentionList',
  component: AttentionList,
  args: { items: sampleAttention },
} satisfies Meta<typeof AttentionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeItems: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('link', { name: '2 new exercise names to review' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: 'Full Body skipped for 19 days' }),
    ).toBeInTheDocument();
  },
};

/** Nothing needs attention: the section is left out. */
export const AllClear: Story = {
  args: { items: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('heading')).not.toBeInTheDocument();
  },
};
