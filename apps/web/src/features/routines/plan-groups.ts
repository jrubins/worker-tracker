import { formatNumber } from '@/lib/format';

/** A plan entry's targets: "4 × 5 @ RPE 8" (empty when it has none). */
export const planTarget = (entry: {
  targetSets: number | null;
  targetReps: string | null;
  targetRpe: number | null;
}) =>
  [
    [entry.targetSets, entry.targetReps].filter((v) => v !== null).join(' × '),
    entry.targetRpe === null ? '' : `@ RPE ${formatNumber(entry.targetRpe)}`,
  ]
    .filter(Boolean)
    .join(' ');

/** Plan entries in order, with entries sharing a superset label gathered into one group. */
export function groupPlan<T extends { superset: string | null }>(entries: readonly T[]) {
  const groups: { superset: string | null; entries: T[] }[] = [];
  for (const entry of entries) {
    const group = entry.superset
      ? groups.find((candidate) => candidate.superset === entry.superset)
      : undefined;
    if (group) group.entries.push(entry);
    else groups.push({ superset: entry.superset, entries: [entry] });
  }
  return groups;
}
