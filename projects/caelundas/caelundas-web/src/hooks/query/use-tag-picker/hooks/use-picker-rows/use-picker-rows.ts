import { useMemo } from "react";

import { useTagTree } from "../../../../tags/use-tag-tree/use-tag-tree";

import type { UsePickerRowsResult } from "./use-picker-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Focuses a neighboring row and drops folders from the picks.
 */
export function usePickerRows(): UsePickerRowsResult {
  // 🪝 Hooks
  const { readFolder } = useTagTree();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The options that are tags to pick. */
    const withoutFolders = (items: readonly FilterOption[]): FilterOption[] => {
      const tags: FilterOption[] = [];

      // A loop rather than a callback keeps the call stacks shallow.
      for (const item of items) {
        if (!readFolder(item)) {
          tags.push(item);
        }
      }

      return tags;
    };
    /** Moves focus to the row a number of rows from an element. */
    const focusSibling = (element: HTMLElement, step: number): void => {
      const scope =
        element.closest("[data-testid='filter-tag-editor']") ??
        element.parentElement;
      const rows = [
        ...(scope?.querySelectorAll<HTMLElement>("[role='option']") ?? []),
      ];
      const index = rows.indexOf(element);

      rows[index === -1 ? 0 : index + step]?.focus();
    };

    return { focusSibling, withoutFolders };
  }, [readFolder]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
