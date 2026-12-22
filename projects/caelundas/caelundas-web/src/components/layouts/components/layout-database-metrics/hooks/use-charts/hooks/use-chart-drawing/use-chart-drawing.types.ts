import type {
  ChartBar,
  ChartPaint,
  ChartSegment,
} from "../../../../components/layout-database-charts/layout-database-charts.types";

// 🏷️ Types

/**
 * What chart drawing gives.
 */
export interface UseChartDrawingResult {
  /**
   * The class a bar's shape takes: a pulse while its group waits.
   */
  findBarClassName: (bar: ChartBar | undefined) => string;
  /**
   * The piece at a position of a bar, if any.
   */
  findChartSegment: (
    bar: ChartBar,
    position?: number,
  ) => ChartSegment | undefined;
  /**
   * How the previous period's bar is painted: muted, or black.
   */
  findPreviousPaint: (plain: boolean) => ChartPaint;
  /**
   * How a piece is painted: its color or the default.
   */
  findSeriesPaint: (color: string | undefined, plain: boolean) => ChartPaint;
  /**
   * Whether no bar or piece is colored, as when colors are off.
   */
  isMonochrome: (bars: readonly ChartBar[]) => boolean;
  /**
   * A tooltip's first rows, and how many were left out.
   */
  limitTooltipRows: <Row extends { name?: unknown }>(
    rows: readonly Row[] | undefined,
  ) => { hidden: number; shown: Row[] };
  /**
   * A chart's stacked series, one per stack position.
   */
  listChartSeries: (bars: readonly ChartBar[]) => number[];
  /**
   * A group's label cut to fit under its column.
   */
  truncateChartLabel: (label?: string) => string;
}
