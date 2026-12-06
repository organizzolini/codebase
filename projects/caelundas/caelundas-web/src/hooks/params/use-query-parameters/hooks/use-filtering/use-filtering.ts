import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { toEventFilterInput } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.constants";
import { useEventFilterTree } from "../../../../filter-strip/use-event-filter-tree/use-event-filter-tree";
import { useSearchChange } from "../use-search-change/use-search-change";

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
  const { toFilterSearch } = useSearchChange();
  const { isSameEventFilter } = useEventFilterTree();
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

    if (!isSameEventFilter(filter, query)) {
      setQuery(filter ?? defaultFilter);
    }
  }

  // 💪 Handlers
  const handleFilterChange = (next: EventFilterQuery): void => {
    void navigate({
      replace: true,
      search: (previous) => ({
        ...toFilterSearch(previous, next, effectiveFilter),
        page: undefined,
      }),
    });
  };
  const handleQueryChange = (next: EventFilterQuery): void => {
    setQuery(next);

    if (
      JSON.stringify(toEventFilterInput(next)) !==
      JSON.stringify(toEventFilterInput(query))
    ) {
      handleFilterChange(next);
    }
  };
  const handleTreeViewSelect = (next: EventFilterQuery): void => {
    setQuery(next);
    handleFilterChange(next);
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

// 🔏 Private Functions

/**
 * The filter of the default view, or none when the data has no such view.
 */
function getDefaultFilter(views: readonly ResolvedView[]): EventFilterQuery {
  return (
    views.find((view) => view.id === DEFAULT_VIEW_ID)?.filter ??
    EMPTY_EVENT_FILTER
  );
}
