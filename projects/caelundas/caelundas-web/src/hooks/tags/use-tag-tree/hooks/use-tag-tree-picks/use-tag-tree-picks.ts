import { useMemo } from "react";

import type { TagShape } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type {
  UseTagTreePicksDependencies,
  UseTagTreePicksResult,
} from "./use-tag-tree-picks.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds fillFromLeaves, leafIdsIn, isTakenIn, readPicks.
 */
export function useTagTreePicks(
  dependencies: Readonly<UseTagTreePicksDependencies>,
): UseTagTreePicksResult {
  // 🪝 Hooks
  const { numberAt } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Marks every tag whose own tags are all covered. */
    const fillFromLeaves = (
      shape: TagShape,
      covered: readonly boolean[],
    ): boolean[] => {
      const full: boolean[] = [];

      for (let index = covered.length - 1; index >= 0; index -= 1) {
        const isLeaf = shape.leaf[index] === true;
        let all = isLeaf ? covered[index] === true : true;

        for (
          let child = index + 1;
          !isLeaf && child < numberAt(shape.end, index);
          child = numberAt(shape.end, child)
        ) {
          all = all && full[child] === true;
        }

        full[index] = all;
      }

      return full;
    };
    /** The tags with none beneath them in the subtree at an index. */
    const leafIdsIn = (
      items: readonly FilterOption[],
      shape: TagShape,
      index: number,
    ): Set<string> => {
      const ids = new Set<string>();

      for (let at = index; at < (shape.end[index] ?? index + 1); at += 1) {
        if (shape.leaf[at] === true) {
          ids.add(items[at]?.value ?? "");
        }
      }

      return ids;
    };
    /** Whether another pick takes all the leaves of the pick at `index`. */
    const isTakenIn = (
      leaves: readonly ReadonlySet<string>[],
      index: number,
    ): boolean => {
      const mine = leaves[index] ?? new Set<string>();

      // Loops rather than callbacks, which would count as more frames.
      for (const [other, theirs] of leaves.entries()) {
        let holds = other !== index;

        for (const leaf of mine) {
          holds = holds && theirs.has(leaf);
        }

        if (holds && (theirs.size > mine.size || other < index)) {
          return true;
        }
      }

      return false;
    };
    /** The fewest tags that cover every full tag. */
    const readPicks = (
      items: readonly FilterOption[],
      shape: TagShape,
      full: readonly boolean[],
    ): string[] => {
      const picks: number[] = [];
      const leaves: Set<string>[] = [];
      const kept = new Set<string>();

      for (let at = 0; at < items.length;) {
        if (full[at]) {
          picks.push(at);
          leaves.push(leafIdsIn(items, shape, at));
          at = shape.end[at] ?? at + 1;
        } else {
          at += 1;
        }
      }

      for (const [index, at] of picks.entries()) {
        if (!isTakenIn(leaves, index)) {
          kept.add(items[at]?.value ?? "");
        }
      }

      return [...kept];
    };

    return { fillFromLeaves, leafIdsIn, readPicks };
  }, [numberAt]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
