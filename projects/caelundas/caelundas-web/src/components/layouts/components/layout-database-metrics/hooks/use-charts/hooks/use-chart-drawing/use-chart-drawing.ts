import { useCallback } from "react";

import {
  DEFAULT_FILL,
  LABEL_LENGTH,
  MONOCHROME_FILL,
  MONOCHROME_STROKE,
  PREVIOUS_SERIES,
  TOOLTIP_ROWS,
} from "../../../../components/layout-database-charts/layout-database-charts.constants";

import type {
  ChartBar,
  ChartPaint,
  ChartSegment,
} from "../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseChartDrawingResult } from "./use-chart-drawing.types";

// 🧩 Hook

/**
 * Finds how a chart's bars, pieces and tooltip are drawn: paint, series, labels and rows.
 */
export function useChartDrawing(): UseChartDrawingResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The piece at a position of a bar; none where the bar has fewer.
  const findChartSegment = useCallback(
    (bar: ChartBar, position?: number): ChartSegment | undefined =>
      position === undefined ? undefined : bar.segments[position],
    [],
  );

  // The class a bar's shape is drawn with: a pulse while its group still waits for its contents, else none.
  const findBarClassName = useCallback(
    (bar: ChartBar | undefined): string =>
      bar?.pending === true ? "animate-pulse" : "",
    [],
  );

  // How the previous period's bar is painted: muted, or black with a white border when colors are off.
  const findPreviousPaint = useCallback(
    (plain: boolean): ChartPaint =>
      plain
        ? { fill: MONOCHROME_FILL, fillOpacity: 0.4, stroke: MONOCHROME_STROKE }
        : {
            fill: "var(--muted-foreground)",
            fillOpacity: 0.25,
            stroke: "var(--muted-foreground)",
          },
    [],
  );

  // How a piece of a bar is painted: its color, else the default; black with a white border when colors are off.
  const findSeriesPaint = useCallback(
    (color: string | undefined, plain: boolean): ChartPaint =>
      plain
        ? { fill: MONOCHROME_FILL, stroke: MONOCHROME_STROKE }
        : { fill: color ?? DEFAULT_FILL },
    [],
  );

  // Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
  const isMonochrome = useCallback((bars: readonly ChartBar[]): boolean => {
    // Loops rather than `every` keep the call stack shallow.
    for (const bar of bars) {
      if (bar.color !== undefined) {
        return false;
      }

      for (const segment of bar.segments) {
        if (segment.color !== undefined) {
          return false;
        }
      }
    }

    return true;
  }, []);

  // The first rows of a tooltip's list, the previous period's among them, and how many were left out.
  const limitTooltipRows = useCallback(
    <Row extends { name?: unknown }>(
      rows: readonly Row[] | undefined,
    ): { hidden: number; shown: Row[] } => {
      const all = rows ?? [];
      const shown = all.filter(
        (row, index) => row.name === PREVIOUS_SERIES || index < TOOLTIP_ROWS,
      );

      return { hidden: all.length - shown.length, shown };
    },
    [],
  );

  // A chart's stacked series, one per stack position, so they stay few however many groups show.
  const listChartSeries = useCallback((bars: readonly ChartBar[]): number[] => {
    let count = 0;

    for (const bar of bars) {
      count = Math.max(count, bar.segments.length);
    }

    return Array.from({ length: count }, (_value, position) => position);
  }, []);

  // A group's label cut to fit under its column, with an ellipsis when it was cut.
  const truncateChartLabel = useCallback(
    (label = ""): string =>
      label.length > LABEL_LENGTH
        ? `${label.slice(0, LABEL_LENGTH - 1)}…`
        : label,
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findBarClassName,
    findChartSegment,
    findPreviousPaint,
    findSeriesPaint,
    isMonochrome,
    limitTooltipRows,
    listChartSeries,
    truncateChartLabel,
  };
}
