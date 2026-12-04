import { useMemo } from "react";

import { isMetricView } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import {
  SORT_MENU,
  TAG_SORT_PARENT,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import { useMetricList } from "../../../../metrics/use-metric-list/use-metric-list";

import type { MetricCatalog } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseSelectScopeResult } from "../../../use-select-scope/use-select-scope.types";
import type {
  UseViewSortItemsDependencies,
  UseViewSortItemsResult,
} from "./use-view-sort-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds createSortItems, createViewSortItems.
 */
export function useViewSortItems(
  dependencies: Readonly<UseViewSortItemsDependencies>,
): UseViewSortItemsResult {
  // 🪝 Hooks
  const {
    createGroupItems,
    createKeyItems,
    createMetricSortItems,
    prefixTagItem,
  } = dependencies;

  const { resolveMetrics } = useMetricList();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The nested choices: the keys groups are ordered by. */
    const createSortItems = (
      fields: readonly EventGroupField[],
      keysOffered?: readonly string[],
    ): CascaderNode[] => {
      const items = createKeyItems(keysOffered);
      const [parent] = createGroupItems(
        fields.filter((field) => field.levels.length > 0),
        SORT_MENU,
      );

      if (parent === undefined) {
        return items;
      }

      const roots: CascaderNode[] = [];
      const order = items.find((item) => item.value === "order");

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const root of parent.children ?? []) {
        roots.push(prefixTagItem(root));
      }

      if (order === undefined) {
        items.push({ ...parent, children: roots, value: TAG_SORT_PARENT });
      } else {
        order.children = roots;
        order.icon = parent.icon;
        order.label = parent.label;
      }

      return items;
    };
    /** The choices a view offers: the metric layouts' own. */
    const createViewSortItems = (
      view: CalendarViewName,
      context: Readonly<{
        columns: readonly string[] | undefined;
        fields: readonly EventGroupField[];
        metrics: readonly string[] | undefined;
        scope: UseSelectScopeResult;
      }>,
      catalog: Readonly<MetricCatalog>,
    ): CascaderNode[] => {
      if (isMetricView(view)) {
        return createMetricSortItems(
          resolveMetrics(catalog, view, context.metrics),
          catalog.bySlug,
        );
      }

      if (view !== "table") {
        return createSortItems(context.fields);
      }

      const { scope } = context;
      const selected = scope.getSelectedColumnIds(context.columns);

      return createSortItems(
        scope.restrictGroupFields(context.fields, selected),
        scope.restrictSortKeys(selected),
      );
    };

    return { createSortItems, createViewSortItems };
  }, [
    createKeyItems,
    createGroupItems,
    prefixTagItem,
    createMetricSortItems,
    resolveMetrics,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
