import { useCallback } from "react";

import { useColorDerive } from "../../../../../../hooks/use-color-derive/use-color-derive";

import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";
import type { PendingGroup } from "../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseChartColorsResult } from "./use-chart-colors.types";

// 🧩 Hook

/**
 * Colors every metric group by id: an attribute's own color, else a shade near its parent's.
 */
export function useChartColors(): UseChartColorsResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useColorDerive();

  // 🏗 Setup
  // Colors every group by its id: an attribute's own color by its key, else a shade near its parent's; none when colors are off.
  const colorMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      attributeColors: ReadonlyMap<string, string> | undefined,
    ): ReadonlyMap<string, string> | undefined => {
      if (attributeColors === undefined) {
        return undefined;
      }

      const colors = new Map<string, string>();
      const pending = seedPending(groups);

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { count, depth, group, index, parent } = item;
        const own =
          group.key === null ? undefined : attributeColors.get(group.key);
        const color =
          own ??
          (parent === undefined
            ? undefined
            : deriveChildColor(readOklch(parent), {
                depth,
                index,
                siblingCount: count,
              }));

        if (color !== undefined) {
          colors.set(group.id, color);
        }

        queueColored(pending, group, { depth, parent: color });
      }

      return colors;
    },
    [deriveChildColor, readOklch],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorMetricGroups };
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
