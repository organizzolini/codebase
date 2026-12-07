import { useTagShape } from "../use-tag-shape/use-tag-shape";

import type { TagShape } from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagCoverResult } from "./use-tag-cover.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Covers tags with picks: a pick covers every tag beneath it, and a tag is full when all its own tags are covered.
 */
export function useTagCover(): UseTagCoverResult {
  // 🪝 Hooks
  const { leafIdsIn, numberAt } = useTagShape();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Marks the tags with none beneath them that the picks cover: those picked, and those beneath a tag picked.
   */
  function coverLeaves(
    items: readonly FilterOption[],
    selected: readonly unknown[],
    shape: TagShape,
  ): boolean[] {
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
  }

  /**
   * Marks every tag whose own tags are all covered, working up from the tags with none beneath them.
   */
  function fillFromLeaves(
    shape: TagShape,
    covered: readonly boolean[],
  ): boolean[] {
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
  }

  /**
   * The fewest tags that cover every full tag, one another pick takes in dropped.
   */
  function readPicks(
    items: readonly FilterOption[],
    shape: TagShape,
    full: readonly boolean[],
  ): string[] {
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
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { coverLeaves, fillFromLeaves, readPicks, setLeavesById };
}

// 🔏 Private Functions

/**
 * Whether the leaves of the pick at `index` are all taken by another pick that takes more, or the same and comes first.
 */
function isTakenIn(
  leaves: readonly ReadonlySet<string>[],
  index: number,
): boolean {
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
}

/**
 * Sets every leaf listed under one of `ids` to `value`: a tag under two parents is one tag, wherever it is listed.
 */
function setLeavesById(
  tags: Readonly<{ items: readonly FilterOption[]; shape: TagShape }>,
  covered: boolean[],
  change: Readonly<{ ids: ReadonlySet<string>; value: boolean }>,
): void {
  for (const [at, item] of tags.items.entries()) {
    if (tags.shape.leaf[at] === true && change.ids.has(item.value)) {
      covered[at] = change.value;
    }
  }
}
