import { useNavigate, useSearch } from "@tanstack/react-router";

import { useSearchChange } from "../use-search-change/use-search-change";

import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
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
  const sort = useSearch({
    from: "/",
    select: (search) => search.sort,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleSortChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toSortChange(next)),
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
  sort: readonly GroupSort[] | undefined,
): Partial<QueryParameters> {
  return { page: undefined, sort: sort?.length === 0 ? undefined : sort };
}
