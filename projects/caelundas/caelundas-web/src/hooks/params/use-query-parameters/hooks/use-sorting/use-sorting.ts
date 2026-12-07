import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import {
  toSortLevels,
  toUrlSorts,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";
import { useSearchChange } from "../use-search-change/use-search-change";

import type { UrlSort } from "../../../../../components/calendar/events-calendar/calendar-search.schemas";
import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseSortingResult } from "./use-sorting.types";

// 🧩 Hook

/**
 * Reads the link's sort and writes its changes as a history entry of their own.
 */
export function useSorting(): UseSortingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();
  const urlSort = useSearch({
    from: "/",
    select: (search) => search.sort,
    structuralSharing: true,
  });

  // 🏗 Setup
  const sort = useMemo(
    () => (urlSort === undefined ? undefined : toSortLevels(urlSort)),
    [urlSort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleSortChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toSortChange(toUrlSorts(next))),
      });
    },
    sort,
  };
}

// 🔏 Private Functions

/**
 * The link change for a sort: none is the default, and the first page returns.
 */
function toSortChange(
  sort: readonly UrlSort[] | undefined,
): Partial<QueryParameters> {
  return { page: undefined, sort: sort?.length === 0 ? undefined : sort };
}
