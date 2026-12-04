import { useMemo } from "react";

import {
  DEFAULT_FILL,
  MONOCHROME_FILL,
  MONOCHROME_STROKE,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.constants";
import {
  deriveChildColor,
  readOklch,
} from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-derive.utilities";

import type {
  ChartBar,
  ChartPaint,
  PendingGroup,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseChartColorsResult } from "./use-chart-colors.types";

// 🧩 Hook

/**
 * Colors a chart: its groups, each series, and whether it is one plain color.
 */
export function useChartColors(): UseChartColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Colors every group by its id: a tag's own color by its key, else a shade near its parent's; none when colors are off.
     */
    const colorMetricGroups = (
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
    };
    /**
     * How a piece of a bar is painted: its color, else the default; black with a white border when colors are off.
     */
    const findSeriesPaint = (
      color: string | undefined,
      plain: boolean,
    ): ChartPaint => {
      return plain
        ? { fill: MONOCHROME_FILL, stroke: MONOCHROME_STROKE }
        : { fill: color ?? DEFAULT_FILL };
    };
    /**
     * How the previous period's bar is painted: muted, or black with a white border when colors are off.
     */
    const findPreviousPaint = (plain: boolean): ChartPaint => {
      return plain
        ? { fill: MONOCHROME_FILL, fillOpacity: 0.4, stroke: MONOCHROME_STROKE }
        : {
            fill: "var(--muted-foreground)",
            fillOpacity: 0.25,
            stroke: "var(--muted-foreground)",
          };
    };
    /**
     * Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
     */
    const isMonochrome = (bars: readonly ChartBar[]): boolean => {
      return bars.every(
        (bar) =>
          bar.color === undefined &&
          bar.segments.every((segment) => segment.color === undefined),
      );
    };

    return {
      colorMetricGroups,
      findPreviousPaint,
      findSeriesPaint,
      isMonochrome,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
