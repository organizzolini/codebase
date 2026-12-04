import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupRowsResult } from "../../../use-group-rows/use-group-rows.types";
import type { UseSortMetricResult } from "../use-sort-metric/use-sort-metric.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseSortIconDependencies {
  findSortMetric: UseSortMetricResult["findSortMetric"];
  isOfferedRow: UseGroupRowsResult["isOfferedRow"];
  labelSort: UseSortMetricResult["labelSort"];
}

/**
 * Holds labelSortChip, listSortNames, isSortChoice, getSortIcon.
 */
export interface UseSortIconResult {
  /**
   * The symbol that leads a sort's chip: its key's icon, or for a tag its row's symbol in the list.
   */
  getSortIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * Whether a row can be ticked as a sort: not the Tag row, nor a folder.
   */
  isSortChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The name a sort's chip shows: a metric's label, else the sort's.
   */
  labelSortChip: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => string;
  /**
   * The names the sorts' chips show, in order; the default sort's is its own.
   */
  listSortNames: (
    sorts: readonly GroupSort[],
    isDefault: boolean,
    context: Readonly<{
      bySlug: ReadonlyMap<string, MetricDescriptor>;
      fields: readonly EventGroupField[];
    }>,
  ) => string[];
  // TODO: Declare what the hook returns.
}
