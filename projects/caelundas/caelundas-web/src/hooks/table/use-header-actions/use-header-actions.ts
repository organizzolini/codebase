import { useMemo } from "react";

import { useMoveItem } from "../../strips/use-move-item/use-move-item";
import { useColumnSort } from "../use-column-sort/use-column-sort";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { HeaderActionContext } from "../../../components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/calendar-display/calendar-table/components/table-header-cell/table-header-cell.types";
import type { UseHeaderActionsResult } from "./use-header-actions.types";

// 🧩 Hook

/**
 * What a table header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
 */
export function useHeaderActions(): UseHeaderActionsResult {
  // 🪝 Hooks
  const { moveListItem } = useMoveItem();

  const { clearColumnSort, getColumnSort, getSortDirection, setColumnSort } =
    useColumnSort();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createColumnActions = (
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
    };
    const createSortActions = (
      column: TableColumn,
      context: Readonly<HeaderActionContext>,
    ): HeaderActions => {
      const { onSortChange, sort } = context;

      if (onSortChange === undefined || getColumnSort(column) === undefined) {
        return {};
      }

      return {
        onClearSort:
          getSortDirection(sort, column) === undefined
            ? undefined
            : () => {
                onSortChange(clearColumnSort(sort, column));
              },
        onSort: (direction) => {
          onSortChange(setColumnSort(sort, column, direction));
        },
      };
    };
    const createHeaderActions = (
      column: TableColumn,
      context: Readonly<HeaderActionContext>,
    ): HeaderActions => ({
      ...createColumnActions(column, context),
      ...createSortActions(column, context),
    });

    return {
      createHeaderActions,
    };
  }, [
    clearColumnSort,
    getColumnSort,
    getSortDirection,
    setColumnSort,
    moveListItem,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
