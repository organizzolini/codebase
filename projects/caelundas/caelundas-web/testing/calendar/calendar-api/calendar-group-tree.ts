import { readGroupTree } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities";
import { toMetricInputQuery } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { createTestQueryClient } from "../../api/query-client";

import type { EventGroupLevelInput } from "../../../src/components/calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type {
  GroupLevelsQuery,
  GroupTree,
  GroupTreeOptions,
} from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QuerySortLevel } from "../../../src/components/query-bar/components/sort-strip/sort-strip.types";

// 🌎 Public Functions

/**
 * Reads the tree the load would read for a query from the mocked API; serve the API first.
 */
export async function readCalendarTree(
  query: GroupLevelsQuery,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  return readGroupTree(createTestQueryClient(), query, {
    isEveryPage: false,
    open: [],
    ...options,
  });
}

/**
 * Reads the tree the load would read for a metric layout over the metrics it read; serve the API first.
 */
export async function readMetricTree(
  layout: Readonly<{
    compare: boolean;
    grouping: readonly EventGroupLevelInput[];
    loadedMetrics: LoadedMetrics;
    previews?: readonly string[] | undefined;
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
      previews: layout.previews,
      readMetrics,
      sort: layout.sort,
    }),
    options,
  );
}
