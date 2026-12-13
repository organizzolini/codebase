import type {
  ChartBar,
  ChartPaint,
  ChartSegment,
} from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";

// 🏷️ Types

/**
 * What chart drawing gives.
 */
export interface UseChartDrawingResult {
  /**
   * The piece at a position of a bar; none.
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
   * How a piece of a bar is painted: its color, else.
   */
  findSeriesPaint: (color: string | undefined, plain: boolean) => ChartPaint;
  /**
   * Whether no bar nor piece has a color, as when colors.
   */
  isMonochrome: (bars: readonly ChartBar[]) => boolean;
  /**
   * The first rows of a tooltip's list, the previous period's among.
   */
  limitTooltipRows: <Row extends { name?: unknown }>(
    rows: readonly Row[] | undefined,
  ) => { hidden: number; shown: Row[] };
  /**
   * A chart's stacked series, one per stack position, so they stay.
   */
  listChartSeries: (bars: readonly ChartBar[]) => number[];
  /**
   * A group's label cut to fit under its column.
   */
  truncateChartLabel: (label?: string) => string;
}
