import { useTagOption } from "../../../use-tag-option/use-tag-option";
import { useTagShape } from "../use-tag-shape/use-tag-shape";

import type {
  TagCheckState,
  TagTreeRow,
} from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type {
  NodeRelation,
  NodeState,
} from "../../../../../components/controls/node-menu/node-menu.types";
import type { TagRowsOptions, UseTagRowsResult } from "./use-tag-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lays tags out as the rows the picker draws, leaving out tags beneath a closed one, each with its picks beneath it.
 */
export function useTagRows(): UseTagRowsResult {
  // 🪝 Hooks
  const { readDepth, readFolder, readName } = useTagOption();
  const { measureTags, readTagRelations } = useTagShape();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Lays tags out as the picker draws them, depth first, leaving out tags beneath a closed one; `showAll` lists every tag.
   */
  function toTagTreeRows(
    items: readonly FilterOption[],
    options: Readonly<TagRowsOptions>,
  ): TagTreeRow[] {
    const rows: TagTreeRow[] = [];
    const shape = measureTags(items);
    let closedAt: number | undefined;

    for (const [index, item] of items.entries()) {
      const depth = readDepth(item);

      if (closedAt !== undefined && depth > closedAt) {
        continue;
      }

      const row = toTagTreeRow(items, { index, item }, options);

      if (row.hasChildren) {
        countBelow(row, readTagRelations(items, shape, index), options);
      }

      closedAt = row.hasChildren && !row.isExpanded ? depth : undefined;
      rows.push(row);
    }

    return rows;
  }

  /**
   * One tag's row: whether it has a handle and is open, how many picks lie beneath it, and whether it is checked.
   */
  function toTagTreeRow(
    items: readonly FilterOption[],
    position: Readonly<{ index: number; item: FilterOption }>,
    options: Readonly<TagRowsOptions>,
  ): TagTreeRow {
    const { expanded, selected, showAll, states } = options;
    const { index, item } = position;
    const depth = readDepth(item);
    const hasChildren = !showAll && depth < readDepth(items[index + 1] ?? item);
    const isExpanded = hasChildren && expanded.has(item.value);

    return {
      depth,
      hasChildren,
      isExpanded,
      isFolder: readFolder(item),
      item,
      name: readName(item),
      nodeStates: {
        children: "unchecked",
        descendants: "unchecked",
        leaves: "unchecked",
      },
      selectedBelow: 0,
      state:
        states?.get(item.value) ??
        (selected.includes(item.value) ? "checked" : "unchecked"),
      totalBelow: 0,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { toTagTreeRows };
}

// 🔏 Private Functions

/**
 * Sets what is picked beneath a tag, over all of it, and which relations would add nothing.
 */
function countBelow(
  row: TagTreeRow,
  below: Record<NodeRelation, string[]>,
  options: Readonly<{
    selected: readonly unknown[];
    states?: ReadonlyMap<string, TagCheckState>;
  }>,
): void {
  const picked = (ids: readonly string[]): number =>
    ids.filter((id) =>
      options.states === undefined
        ? options.selected.includes(id)
        : options.states.get(id) === "checked",
    ).length;

  row.selectedBelow = picked(below.descendants);
  row.nodeStates = {
    children: toState(picked(below.children), below.children.length),
    descendants: toState(picked(below.descendants), below.descendants.length),
    leaves: toState(picked(below.leaves), below.leaves.length),
  };
  row.totalBelow = below.descendants.length;
}

/**
 * The state of a number picked out of a total: all, some or none.
 */
function toState(picked: number, total: number): NodeState {
  if (picked === 0) {
    return "unchecked";
  }

  return picked === total ? "checked" : "indeterminate";
}
