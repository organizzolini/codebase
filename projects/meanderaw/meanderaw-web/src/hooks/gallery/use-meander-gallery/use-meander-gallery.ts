import { useMemo } from "react";

import {
  CARD_MIN_WIDTH_PIXELS,
  GAP_PIXELS,
} from "../../../components/gallery/meander-gallery/meander-gallery.constants";

import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryView,
  SortEntry,
} from "../../use-gallery-search/use-gallery-search.types";
import type { UseMeanderGalleryResult } from "./use-meander-gallery.types";

// 🧩 Hook

/**
 * Counts the gallery's columns and lists its active keys.
 */
export function useMeanderGallery(): UseMeanderGalleryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Lists each key the page is grouped, sorted or filtered by, once.
     */
    const listActiveKeys = (
      request: Readonly<{
        filter: FilterGroup | undefined;
        grouping: readonly string[];
        sorts: readonly SortEntry[];
      }>,
    ): string[] => {
      const keys = new Set<string>(request.grouping);

      for (const { field } of request.sorts) {
        keys.add(field);
      }

      // A stack rather than recursion keeps the frames flat however deep it nests.
      const stack = request.filter === undefined ? [] : [request.filter];

      for (let group = stack.pop(); group !== undefined; group = stack.pop()) {
        for (const node of group.rules) {
          if ("rules" in node) {
            stack.push(node);
          } else {
            keys.add(node.field);
          }
        }
      }

      return [...keys];
    };
    /**
     * How many cards fit a row: as many as the width holds at the narrowest a card gets, and one in the list.
     */
    const getColumnCount = (width: number, view: GalleryView): number => {
      return view === "list"
        ? 1
        : Math.max(
            1,
            Math.floor(
              (width + GAP_PIXELS) / (CARD_MIN_WIDTH_PIXELS + GAP_PIXELS),
            ),
          );
    };

    return { getColumnCount, listActiveKeys };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
