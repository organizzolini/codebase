import type {
  ChartBar,
  ChartSegment,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";

// 🏷️ Types

/**
 * Reads a chart's bars for its tooltip: the segment under the pointer, its rows and its labels.
 */
export interface UseChartTooltipResult {
  /**
   * The piece at a position of a bar; none where the bar has fewer.
   */
  findChartSegment: (
    bar: ChartBar,
    position?: number,
  ) => ChartSegment | undefined;
  /**
   * The first rows of a tooltip's list, the previous period's among them, and how many were left out.
   */
  limitTooltipRows: <Row extends { name?: unknown }>(
    rows: readonly Row[] | undefined,
  ) => { hidden: number; shown: Row[] };
  /**
   * A chart's stacked series, one per stack position, so they stay few however many groups show.
   */
  listChartSeries: (bars: readonly ChartBar[]) => number[];
  /**
   * A group's label cut to fit under its column, with an ellipsis when it was cut.
   */
  truncateChartLabel: (label?: string) => string;
  // TODO: Declare what the hook returns.
}
