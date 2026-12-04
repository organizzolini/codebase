import { useMemo } from "react";

import {
  PAGE_ITEM_HEIGHT,
  PAGES_ABOVE,
} from "../../../components/gallery/gallery-pager/components/page-list/page-list.constants";

import type { UsePageOffsetResult } from "./use-page-offset.types";

// 🧩 Hook

/**
 * Finds where the page list starts, in pixels.
 */
export function usePageOffset(): UsePageOffsetResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Where the list starts: a little above the first page showing, in pixels.
     */
    const startOffset = (first: number): number => {
      return Math.max(0, first - 1 - PAGES_ABOVE) * PAGE_ITEM_HEIGHT;
    };

    return { startOffset };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
