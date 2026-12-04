import { useMemo } from "react";

import { readDepth } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";

import type {
  TagCheckState,
  TagTreeRow,
} from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type {
  UseTagTreeRowsDependencies,
  UseTagTreeRowsResult,
} from "./use-tag-tree-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toTagTreeRows, toTagTreeRow, numberAt.
 */
export function useTagTreeRows(
  dependencies: Readonly<UseTagTreeRowsDependencies>,
): UseTagTreeRowsResult {
  // 🪝 Hooks
  const { countSelectedBelow, readFolder, readName } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Lays tags out as the picker draws them, depth first. */
    const toTagTreeRows = (
      items: readonly FilterOption[],
      options: Readonly<{
        expanded: ReadonlySet<string>;
        selected: readonly unknown[];
        showAll: boolean;
        /**
         * Each tag's check state: picking a tag takes everything beneath it.
         */
        states?: ReadonlyMap<string, TagCheckState>;
      }>,
    ): TagTreeRow[] => {
      const rows: TagTreeRow[] = [];
      let closedAt: number | undefined;

      for (const [index, item] of items.entries()) {
        const depth = readDepth(item);

        if (closedAt !== undefined && depth > closedAt) {
          continue;
        }

        const row = toTagTreeRow(items, { index, item }, options);

        if (row.hasChildren) {
          row.selectedBelow = countSelectedBelow(
            items,
            { depth, index },
            options.selected,
          );
        }

        closedAt = row.hasChildren && !row.isExpanded ? depth : undefined;
        rows.push(row);
      }

      return rows;
    };
    /** One tag's row: whether it has a handle and is open. */
    const toTagTreeRow = (
      items: readonly FilterOption[],
      position: Readonly<{ index: number; item: FilterOption }>,
      options: Parameters<typeof toTagTreeRows>[1],
    ): TagTreeRow => {
      const { expanded, selected, showAll, states } = options;
      const { index, item } = position;
      const depth = readDepth(item);
      const hasChildren =
        !showAll && depth < readDepth(items[index + 1] ?? item);
      const isExpanded = hasChildren && expanded.has(item.value);

      return {
        depth,
        hasChildren,
        isExpanded,
        isFolder: readFolder(item),
        item,
        name: readName(item),
        selectedBelow: 0,
        state:
          states?.get(item.value) ??
          (selected.includes(item.value) ? "checked" : "unchecked"),
      };
    };
    /** Reads a number from a list filled to that index. */
    const numberAt = (list: readonly number[], index: number): number => {
      return Number(list[index]);
    };

    return { numberAt, toTagTreeRows };
  }, [countSelectedBelow, readFolder, readName]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
