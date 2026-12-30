import { readGroupTree } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities";
import { toMetricInputQuery } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { createTestQueryClient } from "../../api/query-client";

import type { FacetsGrouping } from "../../../src/components/calendar-frame/events-api.types";
import type {
  GroupFacetsQuery,
  GroupTree,
  GroupTreeOptions,
} from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { LoadedMetrics } from "../../../src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { SortingFacetInput } from "../../../src/graphql/generated/operations";

// 🌎 Public Functions

/**
 * Reads the tree the load would read for a query from the mocked API; serve the API first.
 */
export async function readCalendarTree(
  query: GroupFacetsQuery,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  return readGroupTree(createTestQueryClient(), query, {
    isEveryPage: false,
    ...options,
  });
}

/**
 * Reads the tree the load would read for a metric layout over the metrics it read; serve the API first.
 */
export async function readMetricTree(
  layout: Readonly<{
    compare: boolean;
    grouping: FacetsGrouping;
    loadedMetrics: LoadedMetrics;
    sort?: readonly SortingFacetInput[] | undefined;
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
