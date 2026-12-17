import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toGroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.utilities";

import type { EventFilterGroupInput } from "../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🌎 Public Functions

/**
 * What a metric layout's groups are read by, given the filter as the API reads it: days, grouping, API-orderable sorts, and the metrics to measure.
 */
export function toMetricInputQuery(
  options: Readonly<
    Pick<UseLayoutMetricsOptions, "compare" | "grouping" | "sort"> &
      Pick<UseLayoutMetricsResult, "days" | "readMetrics"> & {
        filter?: EventFilterGroupInput | null | undefined;
      }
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

/**
 * What a metric layout's groups are read by: days, filter, grouping, API-orderable sorts, and the metrics to measure.
 */
export function toMetricQuery(
  options: Readonly<
    Pick<UseLayoutMetricsOptions, "compare" | "filter" | "grouping" | "sort"> &
      Pick<UseLayoutMetricsResult, "days" | "readMetrics">
  >,
): GroupLevelsQuery {
  return toMetricInputQuery({
    ...options,
    filter: toEventFilterInput(options.filter),
  });
}

// 🔏 Private Functions
