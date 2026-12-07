import { useMemo } from "react";

import type { UseLibraryPagingResult } from "./use-library-paging.types";

// 🧩 Hook

/**
 * Writes the range a page shows and lists the pages.
 */
export function useLibraryPaging(): UseLibraryPagingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The page numbers a library of this many pages offers, at least the first.
     */
    const listPages = (pageCount: number): number[] => {
      return Array.from(
        { length: Math.max(pageCount, 1) },
        (_, index) => index + 1,
      );
    };
    /** The rows a page shows, as first to last of total. */
    const formatRange = (
      page: number,
      limit: number,
      totalCount: number,
    ): string => {
      const first = (page - 1) * limit + 1;
      const last = Math.min(page * limit, totalCount);

      if (first > last) {
        return `0 of ${String(totalCount)}`;
      }

      return first === last
        ? `${String(first)} of ${String(totalCount)}`
        : `${String(first)} to ${String(last)} of ${String(totalCount)}`;
    };

    return { formatRange, listPages };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
