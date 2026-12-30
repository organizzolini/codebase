import { readGroupTree } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/calendar-group-reads.utilities";
import { toOpenGroupCall } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/group-pages-api.utilities";
import { toCalendarEventsInput } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { toMetricInputQuery } from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { createTestQueryClient } from "../../api/query-client";

import { toMockCall } from "./calendar-request";

import type {
  EventsReadQuery,
  FacetsGrouping,
  OpenGroupCallQuery,
  OpenGroupStep,
  PageQuery,
} from "../../../src/components/calendar-frame/events-api.types";
import type {
  GroupFacetsQuery,
  GroupTree,
  GroupTreeOptions,
} from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { LoadedMetrics } from "../../../src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { SortingFacetInput } from "../../../src/graphql/generated/operations";
import type { MockCall } from "./calendar-request";
import type { stubFetch } from "@codebase/testing";

// 🔑 Public Constants

export const API_PAGE_INFO = { count: 1, page: 1, size: 100 };

export const YEAR_ASPECTS: EventsReadQuery = {
  days: ["2026-01-01", "2026-12-31"],
  grouping: { facets: ["simple-aspect"] },
};

// 🌎 Public Functions

/** One read's grouped answer, of `count` pages. */
export function groups(nodes: readonly object[], count = 1): object {
  return {
    eventPage: null,
    groupPage: {
      nodes,
      pageInfo: { ...API_PAGE_INFO, count },
      totalCount: nodes.length,
    },
    timezone: "UTC",
  };
}

/**
 * An open group's call, as the mock reads it, a first page of the default size left out.
 */
export function openCall(
  query: OpenGroupCallQuery,
  path: readonly OpenGroupStep[],
  pagination?: PageQuery,
  isLeaf?: boolean,
): Omit<MockCall, "pagination"> & { pagination?: PageQuery } {
  const { pagination: asked, ...call } = toMockCall(
    toOpenGroupCall(
      {
        base: toCalendarEventsInput(
          isLeaf ? { ...query, extras: undefined } : query,
        ),
        isLeaf,
        pagination,
      },
      path,
    ),
  );

  return asked === undefined || (asked.page === 1 && asked.size === 100)
    ? call
    : { ...call, pagination: asked };
}

/** The body a stubbed request sent. */
export function readBody(stub: ReturnType<typeof stubFetch>, at = 0): string {
  const body = stub.mock.calls[at]?.[1]?.body;

  return typeof body === "string" ? body : "";
}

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
