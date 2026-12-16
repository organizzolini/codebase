import type { PendingGroup } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

// 🌎 Public Functions

/**
 * Stacks what a group colors, so the first pops first: its subgroups, then the previews no subgroup has the id of.
 */
export function queueColored(
  pending: PendingGroup[],
  group: MetricGroup,
  above: Readonly<{ depth: number; parent: string | undefined }>,
): void {
  const children = group.children ?? [];
  const known = new Set<string>();
  const previews: MetricGroup[] = [];
  const queued: PendingGroup[] = [];

  for (const child of children) {
    known.add(child.id);
  }

  for (const preview of group.previews ?? []) {
    if (!known.has(preview.id)) {
      previews.push(preview);
    }
  }

  for (const siblings of [children, previews]) {
    for (const [index, sibling] of siblings.entries()) {
      queued.push({
        count: siblings.length,
        depth: above.depth + 1,
        group: sibling,
        index,
        parent: above.parent,
      });
    }
  }

  pending.push(...queued.toReversed());
}

/**
 * Stacks the groups to color so the first pops first: each with its place among its siblings, none yet colored above it.
 */
export function seedPending(groups: readonly MetricGroup[]): PendingGroup[] {
  const pending: PendingGroup[] = [];

  // Loops rather than array callbacks keep the call stacks shallow.
  for (const [index, group] of groups.entries()) {
    pending.push({
      count: groups.length,
      depth: 1,
      group,
      index,
      parent: undefined,
    });
  }

  return pending.toReversed();
}

// 🔏 Private Functions
