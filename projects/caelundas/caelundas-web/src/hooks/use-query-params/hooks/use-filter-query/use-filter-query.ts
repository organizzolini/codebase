import { useState } from "react";

import { toEventFilterInput } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import {
  isSameEventFilter,
  toLinkedEventFilter,
} from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";

import { getDefaultFilter } from "./use-filter-query.utilities";

import type { EventFilterQuery } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { UseFilterQueryResult } from "./use-filter-query.types";

// 🧩 Hook

/**
 * Holds the filter tree and views. Only a link change replaces the tree, so
 * an edit is not undone.
 */
export function useFilterQuery(
  filter: EventFilterQuery | undefined,
  views: readonly ResolvedView[],
  onFilterChange: (filter: EventFilterQuery) => void,
): UseFilterQueryResult {
  // 🪝 Hooks
  const defaultFilter = getDefaultFilter(views);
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
  const handleViewSelect = (next: EventFilterQuery): void => {
    setQuery(next);
    onFilterChange(toLinkedEventFilter(next));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleQueryChange,
    handleViewSelect,
    query,
  };
}
