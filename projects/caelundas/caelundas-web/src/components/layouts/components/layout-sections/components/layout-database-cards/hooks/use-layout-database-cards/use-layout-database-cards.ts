import { useMemo } from "react";

import { useRangeNavigation } from "../../../../../../hooks/use-range-navigation/use-range-navigation";
import { useTableGroupRow } from "../../../layout-database-table/hooks/use-table-group-row/use-table-group-row";

import type { TableRowModel } from "../../../layout-database-table/layout-database-table.types";
import type {
  DatabaseListNode,
  UseLayoutDatabaseCardsOptions,
  UseLayoutDatabaseCardsResult,
} from "./use-layout-database-cards.types";

// 🧩 Hook

/**
 * Nests the table's rows for the list, colors its groups, and tells the toolbar how to step by its days.
 */
export function useLayoutDatabaseCards(
  options: UseLayoutDatabaseCardsOptions,
  rows: readonly TableRowModel[],
): UseLayoutDatabaseCardsResult {
  const {
    anchor,
    groupColors,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  useRangeNavigation({
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  });

  // 🏗 Setup
  const nodeColors = useMemo(
    () => createRowColors(rows, groupColors),
    [createRowColors, groupColors, rows],
  );
  const nodes = useMemo(() => nestRows(rows), [rows]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { nodeColors, nodes };
}

// 🔏 Private Functions

/**
 * The rows, listed depth first, each nested in the group above it.
 */
function nestRows(rows: readonly TableRowModel[]): DatabaseListNode[] {
  const roots: DatabaseListNode[] = [];
  // The list a row of each depth joins, down to the last row's own.
  const lists = [roots];

  for (const row of rows) {
    const node: DatabaseListNode = { children: [], row };

    lists.length = row.depth + 1;
    lists.at(-1)?.push(node);
    lists.push(node.children);
  }

  return roots;
}
