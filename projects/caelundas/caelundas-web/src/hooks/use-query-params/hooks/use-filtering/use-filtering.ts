import { useNavigate, useSearch } from "@tanstack/react-router";

import { EMPTY_EVENT_FILTER } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { toFilteringSearch } from "./use-filtering.utilities";

import type { EventFilterQuery } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseFilteringResult } from "./use-filtering.types";

// 🧩 Hook

/**
 * Reads the link's filter and writes its changes in place, so edits do not fill the history.
 */
export function useFiltering(
  effectiveFilter: EventFilterQuery = EMPTY_EVENT_FILTER,
): UseFilteringResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const filter = useSearch({
    from: "/",
    select: (search) => search.filter,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    filter,
    handleFilterChange: (next) => {
      void navigate({
        replace: true,
        search: (previous) =>
          toFilteringSearch(previous, next, effectiveFilter),
      });
    },
  };
}
