import type {
  ChartBar,
  ChartPaint,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Colors a chart: its groups, each series, and whether it is one plain color.
 */
export interface UseChartColorsResult {
  /**
   * Colors every group by its id: a tag's own color by its key, else a shade near its parent's; none when colors are off.
   */
  colorMetricGroups: (
    groups: readonly MetricGroup[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
  /**
   * How the previous period's bar is painted: muted, or black with a white border when colors are off.
   */
  findPreviousPaint: (plain: boolean) => ChartPaint;
  /**
   * How a piece of a bar is painted: its color, else the default; black with a white border when colors are off.
   */
  findSeriesPaint: (color: string | undefined, plain: boolean) => ChartPaint;
  /**
   * Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
   */
  isMonochrome: (bars: readonly ChartBar[]) => boolean;
  // TODO: Declare what the hook returns.
}
