import { useCallback } from "react";

import { useFacetMenu } from "../../controls/use-facet-menu/use-facet-menu";

import { useSortColumns } from "./hooks/use-sort-columns/use-sort-columns";

import type {
  HeaderActionContext,
  SortTarget,
} from "../../../components/layouts/layout-database-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/layouts/layout-database-table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../graphql/generated/operations";
import type { UseTableColumnHeadsResult } from "./use-table-column-heads.types";

// 🧩 Hook

/**
 * Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
 */
export function useTableColumnHeads(): UseTableColumnHeadsResult {
  // 🪝 Hooks
  const { moveListItem } = useFacetMenu();
  const {
    clearColumnSort,
    createSortActions,
    getColumnSort,
    isSameTarget,
    setColumnSort,
  } = useSortColumns();

  // 🏗 Setup
  // The column's move and remove actions, each left out when it cannot apply.
  const createColumnActions = useCallback(
    (
      column: TableColumn,
      context: Readonly<HeaderActionContext>,
    ): HeaderActions => {
      const { ids, onColumnsChange } = context;
      const index = ids.indexOf(column.id);

      if (onColumnsChange === undefined || index === -1) {
        return {};
      }

      return {
        onMoveLeft:
          index === 0
            ? undefined
            : () => {
                onColumnsChange(moveListItem(ids, index, -1));
              },
        onMoveRight:
          index === ids.length - 1
            ? undefined
            : () => {
                onColumnsChange(moveListItem(ids, index, 1));
              },
        onRemove:
          ids.length < 2
            ? undefined
            : () => {
                onColumnsChange(ids.filter((id) => id !== column.id));
              },
      };
    },
    [moveListItem],
  );

  // What a header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
  const createHeaderActions = useCallback(
    (
      column: TableColumn,
      context: Readonly<HeaderActionContext>,
    ): HeaderActions => ({
      ...createColumnActions(column, context),
      ...createSortActions(column, context),
    }),
    [createColumnActions, createSortActions],
  );

  // The direction the column is the primary sort in, or nothing when another sort leads.
  const getSortDirection = useCallback(
    (
      sort: readonly QuerySortLevel[],
      column: TableColumn,
    ): SortDirection | undefined => {
      const target: SortTarget | undefined = getColumnSort(column);
      const [primary] = sort;

      return target !== undefined &&
        primary !== undefined &&
        isSameTarget(primary, target)
        ? (primary.sortDirection ?? "ASC")
        : undefined;
    },
    [getColumnSort, isSameTarget],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    clearColumnSort,
    createHeaderActions,
    getColumnSort,
    getSortDirection,
    setColumnSort,
  };
}
