import { useMemo } from "react";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type { PageWindow } from "../../use-meanders.types";
import type { UsePagingWindowResult } from "./use-paging-window.types";

// 🧩 Hook

/**
 * Checks a page window and lists its unread pages.
 */
export function usePagingWindow(): UsePagingWindowResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Lists the pages of a window not read yet, by their number from 2.
     */
    const listMissing = (
      range: PageWindow,
      pages: Readonly<Record<number, MeandersPage>>,
    ): number[] => {
      const missing: number[] = [];

      for (let page = Math.max(range.first, 2); page <= range.last; page += 1) {
        if (pages[page] === undefined) {
          missing.push(page);
        }
      }

      return missing;
    };
    /**
     * Whether a window may be shown: pages that exist, in order.
     */
    const fitsWindow = (range: PageWindow, pageCount: number): boolean => {
      return (
        range.first >= 1 && range.first <= range.last && range.last <= pageCount
      );
    };

    return { fitsWindow, listMissing };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
