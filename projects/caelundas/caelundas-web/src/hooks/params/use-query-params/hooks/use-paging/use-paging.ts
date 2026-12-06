import { useNavigate, useSearch } from "@tanstack/react-router";

import { mergeSearch } from "../../use-query-params.utilities";

import { toPageChange, toPageSizeChange } from "./use-paging.utilities";

import type { UsePagingResult } from "./use-paging.types";

// 🧩 Hook

/**
 * Reads the link's page and page size and writes their changes.
 */
export function usePaging(): UsePagingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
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
