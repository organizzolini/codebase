import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { PendingGroup } from "../../../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseColorQueueResult } from "./use-color-queue.types";

// 🧩 Hook

/**
 * Stacks metric groups for coloring, parents before their subgroups.
 */
export function useColorQueue(): UseColorQueueResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { queueColored, seedPending };
}

// 🔏 Private Functions

/**
 * Stacks a group's subgroups, so the first pops first.
 */
function queueColored(
  pending: PendingGroup[],
  group: MetricGroup,
  above: Readonly<{ depth: number; parent: string | undefined }>,
): void {
  const children = group.children ?? [];
  const queued: PendingGroup[] = [];

  for (const [index, child] of children.entries()) {
    queued.push({
      count: children.length,
      depth: above.depth + 1,
      group: child,
      index,
      parent: above.parent,
    });
  }

  pending.push(...queued.toReversed());
}

/**
 * Stacks the groups to color so the first pops first: each with its place among its siblings, none yet colored above it.
 */
function seedPending(groups: readonly MetricGroup[]): PendingGroup[] {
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
