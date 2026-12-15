import type { UseChartBarsResult } from "./hooks/use-chart-bars/use-chart-bars.types";
import type { UseChartColorsResult } from "./hooks/use-chart-colors/use-chart-colors.types";
import type { UseChartDrawingResult } from "./hooks/use-chart-drawing/use-chart-drawing.types";
import type { UseChartStateResult } from "./hooks/use-chart-state/use-chart-state.types";

// 🏷️ Types

/**
 * What charts gives.
 */
export interface UseChartsResult
  extends
    Pick<
      UseChartStateResult,
      "cycleMetricSort" | "findChartsNotice" | "findMetricSortDirection"
    >,
    UseChartDrawingResult {
  /**
   * The bars of one metric's chart, a bar for each group.
   */
  buildChartBars: UseChartBarsResult["buildChartBars"];
  /**
   * Colors every group by its id: a tag's own color.
   */
  colorMetricGroups: UseChartColorsResult["colorMetricGroups"];
}
