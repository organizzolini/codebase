import { useMemo } from "react";

import { readDepth } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";

import type { TagShape } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type {
  UseTagTreeLeavesDependencies,
  UseTagTreeLeavesResult,
} from "./use-tag-tree-leaves.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds measureTags, setLeavesById, coverLeaves.
 */
export function useTagTreeLeaves(
  dependencies: Readonly<UseTagTreeLeavesDependencies>,
): UseTagTreeLeavesResult {
  // 🪝 Hooks
  const { numberAt } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Finds where each tag's own tags end in the depth-first list. */
    const measureTags = (items: readonly FilterOption[]): TagShape => {
      const depths: number[] = [];
      const end: number[] = [];
      const leaf: boolean[] = [];

      for (const item of items) {
        depths.push(readDepth(item));
      }

      for (let index = items.length - 1; index >= 0; index -= 1) {
        let next = index + 1;

        while (
          next < items.length &&
          numberAt(depths, next) > numberAt(depths, index)
        ) {
          next = numberAt(end, next);
        }

        end[index] = next;
        leaf[index] = next === index + 1;
      }

      return { end, leaf };
    };
    /** Sets every leaf listed under one of `ids` to `value`. */
    const setLeavesById = (
      tags: Readonly<{ items: readonly FilterOption[]; shape: TagShape }>,
      covered: boolean[],
      change: Readonly<{ ids: ReadonlySet<string>; value: boolean }>,
    ): void => {
      for (const [at, item] of tags.items.entries()) {
        if (tags.shape.leaf[at] === true && change.ids.has(item.value)) {
          covered[at] = change.value;
        }
      }
    };
    /** Marks the tags with none beneath them that the picks cover. */
    const coverLeaves = (
      items: readonly FilterOption[],
      selected: readonly unknown[],
      shape: TagShape,
    ): boolean[] => {
      const covered: boolean[] = [];
      let coveredUntil = 0;

      for (const [index, item] of items.entries()) {
        if (selected.includes(item.value)) {
          coveredUntil = Math.max(coveredUntil, numberAt(shape.end, index));
        }

        covered.push(shape.leaf[index] === true && index < coveredUntil);
      }

      // A tag listed under two parents is one tag, so what covers it in one place covers it in every place.
      const ids = new Set(
        items
          .filter((_item, index) => covered[index] === true)
          .map(({ value }) => value),
      );

      setLeavesById({ items, shape }, covered, { ids, value: true });

      return covered;
    };

    return { coverLeaves, measureTags, setLeavesById };
  }, [numberAt]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
