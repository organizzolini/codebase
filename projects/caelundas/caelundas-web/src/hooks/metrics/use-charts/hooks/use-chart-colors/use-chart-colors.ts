import { useCallback } from "react";

import { useColorDerive } from "../../../../query-data/use-color-derive/use-color-derive";

import type { PendingGroup } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseChartColorsResult } from "./use-chart-colors.types";

// 🧩 Hook

/**
 * Colors every metric group by id: a tag's own color, else a shade near its parent's.
 */
export function useChartColors(): UseChartColorsResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useColorDerive();

  // 🏗 Setup
  // Colors every group by its id: a tag's own color by its key, else a shade near its parent's; none when colors are off.
  const colorMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      tagColors: ReadonlyMap<string, string> | undefined,
    ): ReadonlyMap<string, string> | undefined => {
      if (tagColors === undefined) {
        return undefined;
      }

      const colors = new Map<string, string>();
      const pending: PendingGroup[] = groups
        .map((group, index) => ({
          count: groups.length,
          depth: 1,
          group,
          index,
          parent: undefined,
        }))
        .toReversed();

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { count, depth, group, index, parent } = item;
        const own = group.key === null ? undefined : tagColors.get(group.key);
        const color =
          own ??
          (parent === undefined
            ? undefined
            : deriveChildColor(readOklch(parent), {
                depth,
                index,
                siblingCount: count,
              }));
        const children = group.children ?? [];

        if (color !== undefined) {
          colors.set(group.id, color);
        }

        pending.push(
          ...children
            .map((child, childIndex) => ({
              count: children.length,
              depth: depth + 1,
              group: child,
              index: childIndex,
              parent: color,
            }))
            .toReversed(),
        );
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
