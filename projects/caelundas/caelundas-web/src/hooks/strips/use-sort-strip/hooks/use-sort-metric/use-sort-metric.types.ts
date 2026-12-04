import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseSortsResult } from "../use-sorts/use-sorts.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseSortMetricDependencies {
  parseSortToken: UseSortsResult["parseSortToken"];
  toSortToken: UseSortsResult["toSortToken"];
}

/**
 * Holds replaceSortAt, pathSort, labelSort, findSortMetric.
 */
export interface UseSortMetricResult {
  /**
   * The metric a metric sort orders by, or nothing when the catalog lacks it.
   */
  findSortMetric: (
    sort: GroupSort,
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => MetricDescriptor | undefined;
  /**
   * The name a sort's chip shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
   */
  labelSort: (sort: GroupSort, fields: readonly EventGroupField[]) => string;
  /**
   * The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
   */
  pathSort: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => string | undefined;
  /**
   * The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
   */
  replaceSortAt: (
    sorts: readonly GroupSort[],
    index: number,
    picked: string,
  ) => GroupSort[];
  // TODO: Declare what the hook returns.
}
