import type { MetricCatalog } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupItemsResult } from "../../../use-group-items/use-group-items.types";
import type { UseSelectScopeResult } from "../../../use-select-scope/use-select-scope.types";
import type { UseSortItemsResult } from "../use-sort-items/use-sort-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseViewSortItemsDependencies {
  createGroupItems: UseGroupItemsResult["createGroupItems"];
  createKeyItems: UseSortItemsResult["createKeyItems"];
  createMetricSortItems: UseSortItemsResult["createMetricSortItems"];
  prefixTagItem: UseSortItemsResult["prefixTagItem"];
}

/**
 * Holds createSortItems, createViewSortItems.
 */
export interface UseViewSortItemsResult {
  /**
   * The nested choices: the keys groups are ordered by, the tag order holding each tag root with its tags beneath.
   */
  createSortItems: (
    fields: readonly EventGroupField[],
    keysOffered?: readonly string[],
  ) => CascaderNode[];
  /**
   * The choices a view offers: the metric layouts' own, in the table those of the columns selected, else every one.
   */
  createViewSortItems: (
    view: CalendarViewName,
    context: Readonly<{
      columns: readonly string[] | undefined;
      fields: readonly EventGroupField[];
      metrics: readonly string[] | undefined;
      scope: UseSelectScopeResult;
    }>,
    catalog: Readonly<MetricCatalog>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
