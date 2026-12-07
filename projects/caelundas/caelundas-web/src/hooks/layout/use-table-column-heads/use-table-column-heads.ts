import { useCallback } from "react";

import { EVENT_SORT_DIRECTIONS } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { toUrlDirection } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";
import { useChipMenu } from "../../controls/use-chip-menu/use-chip-menu";

import type { UrlSort } from "../../../components/calendar/events-calendar/calendar-search.schemas";
import type {
  HeaderActionContext,
  SortTarget,
} from "../../../components/layouts/table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/layouts/table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../components/layouts/table/table.types";
import type { EventSortLevelInput } from "../../../graphql/generated/operations";
import type { UseChipMenuResult } from "../../controls/use-chip-menu/use-chip-menu.types";
import type { UseTableColumnHeadsResult } from "./use-table-column-heads.types";

// 🧩 Hook

/**
 * Gives what a table's column heads read and write of its sorts, and the actions of each header's menu.
 */
export function useTableColumnHeads(): UseTableColumnHeadsResult {
  // 🪝 Hooks
  const { moveListItem } = useChipMenu();

  // 🏗 Setup

  // 💪 Handlers
  const createActions = useCallback(
    (column: TableColumn, context: Readonly<HeaderActionContext>) =>
      createHeaderActions(column, context, moveListItem),
    [moveListItem],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    clearColumnSort,
    createHeaderActions: createActions,
    getColumnSort,
    getSortDirection,
    setColumnSort,
  };
}

// 🔏 Private Functions

/**
 * The sorts without the column's, or nothing when none are left.
 */
function clearColumnSort(
  sort: readonly EventSortLevelInput[],
  column: TableColumn,
): EventSortLevelInput[] | undefined {
  const target = getColumnSort(column);
  const rest =
    target === undefined
      ? [...sort]
      : sort.filter((entry) => !isSameTarget(entry, target));

  return rest.length === 0 ? undefined : rest;
}

/**
 * The column's move and remove actions, each left out when it cannot apply.
 */
function createColumnActions(
  column: TableColumn,
  context: Readonly<HeaderActionContext>,
  moveListItem: UseChipMenuResult["moveListItem"],
): HeaderActions {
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
}

/**
 * What a header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
 */
function createHeaderActions(
  column: TableColumn,
  context: Readonly<HeaderActionContext>,
  moveListItem: UseChipMenuResult["moveListItem"],
): HeaderActions {
  return {
    ...createColumnActions(column, context, moveListItem),
    ...createSortActions(column, context),
  };
}

/**
 * The column's sort actions, each left out when it cannot apply.
 */
function createSortActions(
  column: TableColumn,
  context: Readonly<HeaderActionContext>,
): HeaderActions {
  const { onSortChange, sort } = context;
  const target = getColumnSort(column);

  if (onSortChange === undefined || target === undefined) {
    return {};
  }

  const [primary] = sort;
  const isPrimary = primary !== undefined && isSameTarget(primary, target);

  return {
    onClearSort: isPrimary
      ? () => {
          onSortChange(clearColumnSort(sort, column));
        }
      : undefined,
    onSort: (direction) => {
      onSortChange(setColumnSort(sort, column, direction));
    },
  };
}

/**
 * The sort a column orders by: name, start, end, duration or its tag; none for a column that cannot sort.
 */
function getColumnSort(column: TableColumn): SortTarget | undefined {
  if (column.kind === "name") {
    return { sortKey: "NAME" };
  }

  if (column.kind === "start" || column.kind === "end") {
    return { sortKey: column.kind === "start" ? "START" : "END" };
  }

  if (column.kind === "duration") {
    return { sortKey: "DURATION" };
  }

  return column.kind === "tag" ? { sortKey: "TAG", tag: column.id } : undefined;
}

/**
 * The direction the column is the primary sort in, or nothing when another sort leads.
 */
function getSortDirection(
  sort: readonly EventSortLevelInput[],
  column: TableColumn,
): undefined | UrlSort["direction"] {
  const target = getColumnSort(column);
  const [primary] = sort;

  return target !== undefined &&
    primary !== undefined &&
    isSameTarget(primary, target)
    ? toUrlDirection(primary.sortDirection)
    : undefined;
}

/**
 * Whether a sort orders by the target.
 */
function isSameTarget(sort: EventSortLevelInput, target: SortTarget): boolean {
  return sort.sortKey === target.sortKey && sort.tag === target.tag;
}

/**
 * The sorts with the column's put first in a direction, replacing its earlier entry.
 */
function setColumnSort(
  sort: readonly EventSortLevelInput[],
  column: TableColumn,
  direction: UrlSort["direction"],
): EventSortLevelInput[] {
  const target = getColumnSort(column);

  if (target === undefined) {
    return [...sort];
  }

  return [
    { ...target, sortDirection: EVENT_SORT_DIRECTIONS[direction] },
    ...sort.filter((entry) => !isSameTarget(entry, target)),
  ];
}
