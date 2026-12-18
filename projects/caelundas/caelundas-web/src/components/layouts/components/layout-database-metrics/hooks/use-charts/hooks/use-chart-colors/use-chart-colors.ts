import { useCallback } from "react";

import { useColorDerive } from "../../../../../../hooks/use-group-colorings/hooks/use-color-derive/use-color-derive";

import { queueColored, seedPending } from "./use-chart-colors.utilities";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
      const pending = seedPending(groups);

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
