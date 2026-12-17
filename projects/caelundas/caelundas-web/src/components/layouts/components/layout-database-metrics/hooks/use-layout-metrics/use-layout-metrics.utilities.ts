import { CALENDAR_PAGE_SIZE } from "../../../../../layout-empty/hooks/use-grouped-emptiness/calendar-loader.constants";
import { toGroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";

import type { GroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🌎 Public Functions

/**
 * What a metric layout's groups are read by: days, filter, grouping, API-orderable sorts, and the metrics to measure.
 */
export function toMetricQuery(
  options: Readonly<
    Pick<UseLayoutMetricsOptions, "compare" | "filter" | "grouping" | "sort"> &
      Pick<UseLayoutMetricsResult, "days" | "readMetrics">
  >,
): GroupLevelsQuery {
  const { compare, days, filter, grouping, readMetrics, sort } = options;

  return toGroupLevelsQuery({
    days,
    extras: { compareToPrevious: compare, metrics: [...readMetrics] },
    filter,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  });
}

// 🔏 Private Functions
