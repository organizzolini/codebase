import { useTagOption } from "../../../use-tag-option/use-tag-option";

import type { TagShape } from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../../../components/controls/node-menu/node-menu.types";
import type { UseTagShapeResult } from "./use-tag-shape.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the shape of a depth-first list of tags: where each tag's own tags end, which have none, and what lies beneath.
 */
export function useTagShape(): UseTagShapeResult {
  // 🪝 Hooks
  const { readDepth, readFolder } = useTagOption();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Finds where each tag's own tags end in the depth-first list, and which tags have none.
   */
  function measureTags(items: readonly FilterOption[]): TagShape {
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
  }

  /**
   * The ids a tag's children, descendants and leaves offer to pick, each once and never a folder; none for a tag not listed.
   */
  function readTagRelations(
    items: readonly FilterOption[],
    shape: TagShape,
    start: number,
  ): Record<NodeRelation, string[]> {
    const found = {
      children: new Set<string>(),
      descendants: new Set<string>(),
      leaves: new Set<string>(),
    };
    const first = items[start];
    const childDepth = first === undefined ? 0 : readDepth(first) + 1;

    for (
      let index = start + 1;
      index < numberAt(shape.end, start);
      index += 1
    ) {
      const item = items.at(index);

      if (item !== undefined && !readFolder(item)) {
        found.descendants.add(item.value);

        if (readDepth(item) === childDepth) {
          found.children.add(item.value);
        }

        if (shape.leaf[index] === true) {
          found.leaves.add(item.value);
        }
      }
    }

    return {
      children: [...found.children],
      descendants: [...found.descendants],
      leaves: [...found.leaves],
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { leafIdsIn, measureTags, numberAt, readTagRelations };
}

// 🔏 Private Functions

/**
 * The tags with none beneath them in the subtree at an index, by id.
 */
function leafIdsIn(
  items: readonly FilterOption[],
  shape: TagShape,
  index: number,
): Set<string> {
  const ids = new Set<string>();

  for (let at = index; at < (shape.end[index] ?? index + 1); at += 1) {
    if (shape.leaf[at] === true) {
      ids.add(items[at]?.value ?? "");
    }
  }

  return ids;
}

/**
 * Reads a number from a list the caller has filled to that index.
 */
function numberAt(list: readonly number[], index: number): number {
  return Number(list[index]);
}
