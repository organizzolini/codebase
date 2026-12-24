import { useCallback } from "react";

import {
  DEFAULT_FILL,
  LABEL_LENGTH,
  MONOCHROME_FILL,
  MONOCHROME_STROKE,
} from "../../../../components/layout-database-charts/layout-database-charts.constants";

import type {
  ChartBar,
  ChartPaint,
} from "../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseChartDrawingResult } from "./use-chart-drawing.types";

// 🧩 Hook

/**
 * Finds how a chart's bars are drawn: paint, pulse and labels.
 */
export function useChartDrawing(): UseChartDrawingResult {
  // 🪝 Hooks

  // 🏗 Setup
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

  // How a bar is painted: its color, else the default; black with a white border when colors are off.
  const findSeriesPaint = useCallback(
    (color: string | undefined, plain: boolean): ChartPaint =>
      plain
        ? { fill: MONOCHROME_FILL, stroke: MONOCHROME_STROKE }
        : { fill: color ?? DEFAULT_FILL },
    [],
  );

  // Whether no bar has a color, as when colors are off, so they are drawn black with white borders.
  const isMonochrome = useCallback((bars: readonly ChartBar[]): boolean => {
    // A loop rather than `every` keeps the call stack shallow.
    for (const bar of bars) {
      if (bar.color !== undefined) {
        return false;
      }
    }

    return true;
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
    findPreviousPaint,
    findSeriesPaint,
    isMonochrome,
    truncateChartLabel,
  };
}
