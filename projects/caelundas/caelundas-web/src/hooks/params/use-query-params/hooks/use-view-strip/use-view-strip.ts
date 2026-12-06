import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { toLinkedEventFilter } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";
import { useFiltering } from "../use-filtering/use-filtering";
import { useGrouping } from "../use-grouping/use-grouping";
import { useSorting } from "../use-sorting/use-sorting";
import { useViewing } from "../use-viewing/use-viewing";

import {
  deriveViewStrip,
  findActiveViewId,
  getViewSelection,
  resolveViews,
  toLinkedSelection,
} from "./use-view-strip.utilities";

import type {
  UseViewStripProperties,
  UseViewStripResult,
} from "./use-view-strip.types";

// 🧩 Hook

/**
 * Resolves the views the facets offer, names the one the link matches, else Custom, and writes a view picked to the link.
 */
export function useViewStrip(
  properties: Readonly<UseViewStripProperties>,
): UseViewStripResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER, facets } = properties;

  // 🪝 Hooks
  const views = resolveViews(facets);
  const { filter } = useFiltering();
  const { sort } = useSorting();
  const { grouping, isDefault } = useGrouping(facets, { effectiveFilter });
  const { handleViewSelect } = useViewing();

  // 🏗 Setup
  const activeId = findActiveViewId(
    views,
    toLinkedSelection({
      effectiveFilter,
      filter,
      grouping,
      isDefaultGrouping: isDefault,
      sort,
    }),
  );
  const { active, activeIcon, items, value } = deriveViewStrip(views, activeId);

  // 💪 Handlers
  const handleValueChange = ([picked]: readonly string[]): boolean => {
    const selection = getViewSelection(views, picked);

    if (selection === undefined) {
      return false;
    }

    handleViewSelect({
      ...selection,
      filter: toLinkedEventFilter(selection.filter),
    });

    return true;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { active, activeIcon, handleValueChange, items, value };
}
