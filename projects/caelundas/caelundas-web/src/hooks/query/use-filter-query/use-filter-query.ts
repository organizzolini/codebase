import { useState } from "react";

import { toEventFilterInput } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities";
import { useFilterTree } from "../use-filter-strip/hooks/use-filter-tree/use-filter-tree";

import { useDefaultFilter } from "./hooks/use-default-filter/use-default-filter";

import type { EventFilterQuery } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "../../../components/calendar-query/calendar-filters/components/presets/presets.types";
import type { UseFilterQueryResult } from "./use-filter-query.types";

// 🧩 Hook

/**
 * Holds the filter tree and presets. Only a link change replaces the tree, so
 * an edit is not undone.
 */
export function useFilterQuery(
  filter: EventFilterQuery | undefined,
  presets: readonly ResolvedPreset[],
  onFilterChange: (filter: EventFilterQuery) => void,
): UseFilterQueryResult {
  // 🪝 Hooks
  const { getDefaultFilter } = useDefaultFilter();

  const { isSameEventFilter, toLinkedEventFilter } = useFilterTree();

  const defaultFilter = getDefaultFilter(presets);
  const [query, setQuery] = useState(filter ?? defaultFilter);
  const [seenFilter, setSeenFilter] = useState(filter);

  // 🏗 Setup
  if (!isSameEventFilter(filter, seenFilter)) {
    setSeenFilter(filter);

    if (!isSameEventFilter(filter, toLinkedEventFilter(query))) {
      setQuery(filter ?? defaultFilter);
    }
  }

  // 💪 Handlers
  const handleQueryChange = (next: EventFilterQuery): void => {
    setQuery(next);

    if (
      JSON.stringify(toEventFilterInput(next)) !==
      JSON.stringify(toEventFilterInput(query))
    ) {
      onFilterChange(toLinkedEventFilter(next));
    }
  };
  const handlePresetSelect = (next: EventFilterQuery): void => {
    setQuery(next);
    onFilterChange(toLinkedEventFilter(next));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handlePresetSelect,
    handleQueryChange,
    query,
  };
}
