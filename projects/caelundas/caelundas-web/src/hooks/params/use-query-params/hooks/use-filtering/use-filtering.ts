import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { toEventFilterInput } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import {
  isSameEventFilter,
  toLinkedEventFilter,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";

import { getDefaultFilter, toFilteringSearch } from "./use-filtering.utilities";

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { UseFilteringResult } from "./use-filtering.types";

// 🧩 Hook

/**
 * Reads the link's filter and holds the tree edited, so only a link change replaces it; writes replace the history entry.
 */
export function useFiltering(
  effectiveFilter: EventFilterQuery = EMPTY_EVENT_FILTER,
  views: readonly ResolvedView[] = [],
): UseFilteringResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const filter = useSearch({
    from: "/",
    select: (search) => search.filter,
    structuralSharing: true,
  });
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
  const handleFilterChange = (next: EventFilterQuery): void => {
    void navigate({
      replace: true,
      search: (previous) => toFilteringSearch(previous, next, effectiveFilter),
    });
  };
  const handleQueryChange = (next: EventFilterQuery): void => {
    setQuery(next);

    if (
      JSON.stringify(toEventFilterInput(next)) !==
      JSON.stringify(toEventFilterInput(query))
    ) {
      handleFilterChange(toLinkedEventFilter(next));
    }
  };
  const handleTreeViewSelect = (next: EventFilterQuery): void => {
    setQuery(next);
    handleFilterChange(toLinkedEventFilter(next));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    filter,
    handleFilterChange,
    handleQueryChange,
    handleTreeViewSelect,
    query,
  };
}
