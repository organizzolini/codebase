import { useNavigate, useSearch } from "@tanstack/react-router";

import { useSearchChange } from "../use-search-change/use-search-change";

import type { QueryParameters } from "../../use-query-parameters.types";
import type { UsePagingResult } from "./use-paging.types";

// 🧩 Hook

/**
 * Reads the link's page and page size and writes their changes.
 */
export function usePaging(): UsePagingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();
  const page = useSearch({ from: "/", select: (search) => search.page });
  const size = useSearch({
    from: "/",
    select: (search) => search["page.size"],
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handlePageChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toPageChange(next)),
      });
    },
    handlePageSizeChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toPageSizeChange(next)),
      });
    },
    page,
    size,
  };
}

// 🔏 Private Functions

/**
 * The link change for a page: the first is the default, so the link leaves it out.
 */
function toPageChange(page: number): Partial<QueryParameters> {
  return { page: page <= 1 ? undefined : page };
}

/**
 * The link change for a page size: a new size starts over at the first page.
 */
function toPageSizeChange(size: number): Partial<QueryParameters> {
  return { page: undefined, "page.size": size };
}
