import { useCallback } from "react";

import { useColorDerive } from "../../../../../../hooks/use-color-derive/use-color-derive";

import { useColorQueue } from "./hooks/use-color-queue/use-color-queue";

import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";
import type { UseChartColorsResult } from "./use-chart-colors.types";

// 🧩 Hook

/**
 * Colors every metric group by id: an attribute's own color, else a shade near its parent's.
 */
export function useChartColors(): UseChartColorsResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useColorDerive();
  const { queueColored, seedPending } = useColorQueue();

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
    [deriveChildColor, queueColored, readOklch, seedPending],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorMetricGroups };
}
