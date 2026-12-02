import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { sampleKeyLifts } from './fixtures';
import { KeyLifts } from './key-lifts';

const meta = {
  title: 'Stats/KeyLifts',
  component: KeyLifts,
  args: { lifts: sampleKeyLifts },
} satisfies Meta<typeof KeyLifts>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three lifts going up and one stalled. */
export const FourLifts: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+19 lb')).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: /Seated DB Shoulder Press.*Stalled/ }),
    ).toBeInTheDocument();
    await expect(canvas.getByText('BW + 25 lb × 5')).toBeInTheDocument();
  },
};
export const Empty: Story = { args: { lifts: [] } };
