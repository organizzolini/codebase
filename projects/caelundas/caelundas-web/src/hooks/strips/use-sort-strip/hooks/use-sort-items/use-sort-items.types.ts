import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseSortIconResult } from "../use-sort-icon/use-sort-icon.types";
import type { UseSortMetricResult } from "../use-sort-metric/use-sort-metric.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseSortItemsDependencies {
  findSortMetric: UseSortMetricResult["findSortMetric"];
  getSortIcon: UseSortIconResult["getSortIcon"];
}

/**
 * Holds getSortChipIcon, flipSortAt, createKeyItems, createMetricSortItems, prefixTagItem.
 */
export interface UseSortItemsResult {
  /**
   * The keys groups are ordered by, all or those offered.
   */
  createKeyItems: (keysOffered?: readonly string[]) => CascaderNode[];
  /**
   * The choices the metric layouts offer: the tag order, the name, then each metric measured, which orders the groups by its value.
   */
  createMetricSortItems: (
    slugs: readonly string[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => CascaderNode[];
  /**
   * The same sorts with the one at an index turned the other way round.
   */
  flipSortAt: (sorts: readonly GroupSort[], index: number) => GroupSort[];
  /**
   * The symbol that leads a sort's chip: a metric's own icon, else the sort's.
   */
  getSortChipIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => ReactNode;
  /**
   * A tag row and the rows beneath it, their values marked as sorting by a tag, so they cannot be taken for a key.
   */
  prefixTagItem: (item: CascaderNode) => CascaderNode;
  // TODO: Declare what the hook returns.
}
