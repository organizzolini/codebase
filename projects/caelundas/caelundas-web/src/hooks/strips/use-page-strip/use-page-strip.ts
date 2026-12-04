import { useMemo } from "react";

import type { UsePageStripResult } from "./use-page-strip.types";

// 🧩 Hook

/**
 * Clamps, counts and ranges the pages the strip loads.
 */
export function usePageStrip(): UsePageStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The pages loaded after a page is checked or unchecked. */
    const toLoadedPages = (page: number, checked: boolean): number => {
      return checked ? page : Math.max(1, page - 1);
    };
    /** The events a page covers in the longest list, such as "26–50". */
    const getPageRange = (
      page: number,
      limit: number,
      longest: number,
    ): string => {
      const start = (page - 1) * limit + 1;
      const end = Math.max(start, Math.min(page * limit, longest));

      return `${String(start)}–${String(end)}`;
    };
    /** How many pages the longest list takes at a page size. */
    const getPageCount = (longest: number, limit: number): number => {
      return Math.max(1, Math.ceil(longest / limit));
    };
    /** The pages loaded, kept within the pages there are. */
    const clampPages = (pages: number, count: number): number => {
      return Math.min(Math.max(1, pages), count);
    };

    return { clampPages, getPageCount, getPageRange, toLoadedPages };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
