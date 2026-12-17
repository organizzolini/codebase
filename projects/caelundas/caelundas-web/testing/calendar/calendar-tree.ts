import { readGroupTree } from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.utilities";
import { toMetricInputQuery } from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-metric-query.utilities";

import type {
  GroupTree,
  GroupTreeOptions,
} from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.types";
import type { LoadedMetrics } from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-metrics.types";
import type { QuerySortLevel } from "../../src/components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../src/graphql/generated/operations";
import type { GroupLevelsQuery } from "../../src/hooks/query-data/use-group-levels/use-group-levels.types";

/**
 * Reads the tree the load would read for a query from the mocked API, the top level first and the open groups beneath it; serve the API first.
 */
export async function readCalendarTree(
  query: GroupLevelsQuery,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  return readGroupTree(query, { isEveryPage: false, open: [], ...options });
}

/**
 * Reads the tree the load would read for a metric layout over the metrics it read; serve the API first.
 */
export async function readMetricTree(
  layout: Readonly<{
    compare: boolean;
    grouping: readonly EventGroupLevelInput[];
    loadedMetrics: LoadedMetrics;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  const { days, readMetrics } = layout.loadedMetrics;

  return readCalendarTree(
    toMetricInputQuery({
      compare: layout.compare,
      days,
      filter: null,
      grouping: layout.grouping,
      readMetrics,
      sort: layout.sort,
    }),
    options,
  );
}
