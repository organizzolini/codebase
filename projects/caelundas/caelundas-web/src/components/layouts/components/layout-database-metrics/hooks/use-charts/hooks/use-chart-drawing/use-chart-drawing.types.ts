import type {
  ChartBar,
  ChartPaint,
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
   * How the previous period's bar is painted: muted, or black.
   */
  findPreviousPaint: (plain: boolean) => ChartPaint;
  /**
   * How a bar is painted: its color or the default.
   */
  findSeriesPaint: (color: string | undefined, plain: boolean) => ChartPaint;
  /**
   * Whether no bar is colored, as when colors are off.
   */
  isMonochrome: (bars: readonly ChartBar[]) => boolean;
  /**
   * A group's label cut to fit under its column.
   */
  truncateChartLabel: (label?: string) => string;
}
