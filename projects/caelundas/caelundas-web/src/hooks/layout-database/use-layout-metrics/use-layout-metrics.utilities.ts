import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toGroupSort } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.utilities";

import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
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
  const sorts = toGroupSort(sort);

  return {
    days,
    disabled: grouping.length === 0,
    extras: { compareToPrevious: compare, metrics: [...readMetrics] },
    filter: toEventFilterInput(filter),
    grouping: toEventGroupingInput(grouping),
    page: 1,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort: sorts.length > 0 ? sorts : undefined,
  };
}

// 🔏 Private Functions
