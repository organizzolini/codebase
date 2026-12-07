import { useTagOption } from "../use-tag-option/use-tag-option";

import { useTagCover } from "./hooks/use-tag-cover/use-tag-cover";
import { useTagRows } from "./hooks/use-tag-rows/use-tag-rows";
import { useTagShape } from "./hooks/use-tag-shape/use-tag-shape";

import type { TagCheckState } from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../components/controls/node-menu/node-menu.types";
import type { UseEventFilterTagTreeResult } from "./use-event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the picker's tag tree: what the picks cover, what each tag holds, and how a tag toggles.
 */
export function useEventFilterTagTree(): UseEventFilterTagTreeResult {
  // 🪝 Hooks
  const { readDepth } = useTagOption();
  const { leafIdsIn, measureTags, numberAt, readTagRelations } = useTagShape();
  const { coverLeaves, fillFromLeaves, readPicks, setLeavesById } =
    useTagCover();
  const { toTagTreeRows } = useTagRows();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Finds every tag above any of the given tags, so a list opens already showing the tags a rule holds.
   */
  function findAncestors(
    items: readonly FilterOption[],
    ids: readonly unknown[],
  ): Set<string> {
    const ancestors = new Set<string>();

    // Walking the depth-first list with the path so far, rather than looking
    // each tag's parent up, reads it once.
    const path: { depth: number; id: string }[] = [];

    for (const item of items) {
      const depth = readDepth(item);

      while (path.length > 0 && (path.at(-1)?.depth ?? 0) >= depth) {
        path.pop();
      }

      if (ids.includes(item.value)) {
        for (const above of path) {
          ancestors.add(above.id);
        }
      }

      path.push({ depth, id: item.value });
    }

    return ancestors;
  }

  /**
   * Each tag's state for the picks, where picking a tag picks all beneath it: checked, partial, or unchecked.
   */
  function getTagStates(
    items: readonly FilterOption[],
    selected: readonly unknown[],
  ): Map<string, TagCheckState> {
    const shape = measureTags(items);
    const covered = coverLeaves(items, selected, shape);
    const full = fillFromLeaves(shape, covered);
    const states = new Map<string, TagCheckState>();

    // Running counts of the leaves covered, so what lies beneath a tag is read
    // as one difference.
    const counts = [0];
    let total = 0;

    for (const flag of covered) {
      total += Number(flag);
      counts.push(total);
    }

    for (const [index, item] of items.entries()) {
      const below =
        numberAt(counts, numberAt(shape.end, index)) - numberAt(counts, index);

      states.set(
        item.value,
        full[index] ? "checked" : below > 0 ? "partial" : "unchecked",
      );
    }

    return states;
  }

  /**
   * The ids a tag's children, descendants or leaves offer to pick, each once and never a folder.
   */
  function listTagRelation(
    items: readonly FilterOption[],
    id: string,
    relation: NodeRelation,
  ): string[] {
    const index = items.findIndex((item) => item.value === id);

    return readTagRelations(items, measureTags(items), index)[relation];
  }

  /**
   * Toggles a tag with everything beneath it, then the tags above follow; picks are the fewest tags that cover them.
   */
  function toggleTag(
    items: readonly FilterOption[],
    selected: readonly unknown[],
    id: string,
  ): string[] {
    const index = items.findIndex((item) => item.value === id);
    const shape = measureTags(items);

    if (index === -1) {
      return selected.filter((pick) => typeof pick === "string");
    }

    const covered = coverLeaves(items, selected, shape);
    const wasFull = fillFromLeaves(shape, covered)[index] ?? false;

    setLeavesById({ items, shape }, covered, {
      ids: leafIdsIn(items, shape, index),
      value: !wasFull,
    });

    return readPicks(items, shape, fillFromLeaves(shape, covered));
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findAncestors,
    getTagStates,
    listTagRelation,
    toggleTag,
    toTagTreeRows,
  };
}
