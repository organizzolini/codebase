import { useMemo } from "react";

import {
  LABEL_LENGTH,
  PREVIOUS_SERIES,
  TOOLTIP_ROWS,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.constants";

import type {
  ChartBar,
  ChartSegment,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { UseChartTooltipResult } from "./use-chart-tooltip.types";

// 🧩 Hook

/**
 * Reads a chart's bars for its tooltip: the segment under the pointer, its rows and its labels.
 */
export function useChartTooltip(): UseChartTooltipResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The piece at a bar position, or none.
     */
    const findChartSegment = (
      bar: ChartBar,
      position?: number,
    ): ChartSegment | undefined => {
      return position === undefined ? undefined : bar.segments[position];
    };
    /**
     * A tooltip's first rows and how many were left out.
     */
    const limitTooltipRows = <Row extends { name?: unknown }>(
      rows: readonly Row[] | undefined,
    ): { hidden: number; shown: Row[] } => {
      const all = rows ?? [];
      const shown = all.filter(
        (row, index) => row.name === PREVIOUS_SERIES || index < TOOLTIP_ROWS,
      );

      return { hidden: all.length - shown.length, shown };
    };
    /**
     * A chart's stacked series, one per stack position.
     */
    const listChartSeries = (bars: readonly ChartBar[]): number[] => {
      let count = 0;

      for (const bar of bars) {
        count = Math.max(count, bar.segments.length);
      }

      return Array.from({ length: count }, (_value, position) => position);
    };
    /**
     * A group's label cut to fit its column.
     */
    const truncateChartLabel = (label = ""): string => {
      return label.length > LABEL_LENGTH
        ? `${label.slice(0, LABEL_LENGTH - 1)}…`
        : label;
    };

    return {
      findChartSegment,
      limitTooltipRows,
      listChartSeries,
      truncateChartLabel,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
