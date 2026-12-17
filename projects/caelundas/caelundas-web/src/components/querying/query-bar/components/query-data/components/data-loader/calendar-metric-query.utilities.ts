import { toGroupLevelsQuery } from "../../../../../../../hooks/query-data/use-group-levels/use-group-levels.utilities";

import { CALENDAR_PAGE_SIZE } from "./calendar-loader.constants";

import type { EventFilterGroupInput } from "../../../../../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../../../../../../hooks/query-data/use-group-levels/use-group-levels.types";
import type { MetricLayoutOptions } from "../../../../../../layouts/layout-database-metrics/metrics-layout.types";
import type { LoadedMetrics } from "./calendar-metrics.types";

// 🌎 Public Functions

/**
 * What a metric layout's groups are read by, given the filter as the API reads it: days, grouping, API-orderable sorts, and the metrics to measure.
 */
export function toMetricInputQuery(
  options: Readonly<
    Pick<LoadedMetrics, "days" | "readMetrics"> &
      Pick<MetricLayoutOptions, "compare" | "grouping" | "sort"> & {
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

// 🔏 Private Functions
