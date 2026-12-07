import { useMemo } from "react";

import type { UseLibraryPaginationResult } from "./use-library-pagination.types";

// 🧩 Hook

/**
 * Numbers the pages and words a page past the end.
 */
export function useLibraryPagination(): UseLibraryPaginationResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Says the page asked for does not exist, and how many do. */
    const pastEndMessage = (page: number, pageCount: number): string => {
      const pages = `${String(pageCount)} ${pageCount === 1 ? "page" : "pages"}`;
      return `Page ${String(page)} does not exist; the library has ${pages}.`;
    };
    /** The page numbers to offer, with a gap where pages are skipped. */
    const pageNumbers = (
      page: number,
      pageCount: number,
    ): ("gap" | number)[] => {
      const shown = Array.from(
        { length: pageCount },
        (_, index) => index + 1,
      ).filter(
        (candidate) =>
          candidate === 1 ||
          candidate === pageCount ||
          Math.abs(candidate - page) <= 1,
      );

      return shown.flatMap((candidate, index) => {
        const previous = shown[index - 1];
        return previous !== undefined && candidate - previous > 1
          ? ["gap", candidate]
          : [candidate];
      });
    };
    /** Whether a page lies beyond the last page of a library. */
    const isPastEnd = (
      page: number,
      totalCount: number,
      pageCount: number,
    ): boolean => {
      return totalCount > 0 && page > pageCount;
    };

    return { isPastEnd, pageNumbers, pastEndMessage };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
