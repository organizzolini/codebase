import { useMemo } from "react";

import {
  readData,
  readDepth,
} from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";
import { TAG_FOLDER } from "../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type { UseTagTreeNamesResult } from "./use-tag-tree-names.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds readFolder, readName, countSelectedBelow.
 */
export function useTagTreeNames(): UseTagTreeNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Whether a tag option is a folder: listed to open its tags. */
    const readFolder = (item: FilterOption): boolean => {
      return TAG_FOLDER.safeParse(item.data).data?.folder === true;
    };
    /** Reads the name a tag's row shows: its own, or its label. */
    const readName = (item: FilterOption): string => {
      return readData(item)?.name ?? item.label;
    };
    /**
     * Counts the picked tags beneath the tag at an index.
     */
    const countSelectedBelow = (
      items: readonly FilterOption[],
      position: Readonly<{ depth: number; index: number }>,
      selected: readonly unknown[],
    ): number => {
      const { depth, index } = position;
      let count = 0;

      for (const item of items.slice(index + 1)) {
        if (readDepth(item) <= depth) {
          break;
        }

        if (selected.includes(item.value)) {
          count += 1;
        }
      }

      return count;
    };

    return { countSelectedBelow, readFolder, readName };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
