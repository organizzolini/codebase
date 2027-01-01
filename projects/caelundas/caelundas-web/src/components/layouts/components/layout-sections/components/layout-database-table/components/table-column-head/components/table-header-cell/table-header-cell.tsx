import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Trash2,
  X,
} from "lucide-react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@codebase/presentation";

import { AttributeLead } from "../../../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { useTable } from "../../../../hooks/use-table/use-table";
import { PILL_CLASS_NAME } from "../../../../layout-database-table.constants";

import { SORT_ITEMS } from "./table-header-cell.constants";

import type { SortOrder } from "../../../../../../../../../../graphql/generated/operations";
import type { TableColumn } from "../../../../layout-database-table.types";
import type { HeaderActions } from "./table-header-cell.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A column, how it is sorted, and what its menu can do. */
export interface TableHeaderCellProperties extends HeaderActions {
  className?: string;
  column: TableColumn;
  sortDirection?: SortOrder | undefined;
}

// 🧩 Component

/**
 * Renders a column's name as a pill with its sort arrow and a menu to sort, move, or deselect it.
 */
export function TableHeaderCell(
  properties: Readonly<TableHeaderCellProperties>,
): ReactNode {
  const {
    className,
    column,
    onClearSort,
    onMoveLeft,
    onMoveRight,
    onRemove,
    onSort,
    sortDirection,
  } = properties;

  // 🪝 Hooks
  const { isPositionColumn } = useTable();

  // 🏗 Setup
  const SortIcon = sortDirection === "ASCENDING" ? ArrowUp : ArrowDown;
  const sortLabel =
    sortDirection === "ASCENDING" ? "Sorted ascending" : "Sorted descending";
  const pill = (
    <span
      className={PILL_CLASS_NAME}
      data-testid="table-header-pill"
    >
      <AttributeLead
        icon={column.icon}
        id={column.id}
        label={column.label}
      />
      {column.label}
      {sortDirection === undefined ? null : (
        <SortIcon
          aria-label={sortLabel}
          className="size-3"
          data-testid="sort-indicator"
          role="img"
        />
      )}
    </span>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-header-cell"
    >
      {isPositionColumn(column) ? (
        pill
      ) : (
        <ContextMenu>
          <ContextMenuTrigger
            render={<span className="inline-flex" />}
            tabIndex={0}
          >
            {pill}
          </ContextMenuTrigger>
          <ContextMenuContent
            align="start"
            side="bottom"
          >
            {SORT_ITEMS.map(({ direction, Icon, label }) => (
              <ContextMenuItem
                key={direction}
                disabled={onSort === undefined}
                onClick={() => {
                  onSort?.(direction);
                }}
              >
                <Icon aria-hidden="true" />
                {label}
              </ContextMenuItem>
            ))}
            {onClearSort === undefined ? null : (
              <ContextMenuItem
                onClick={() => {
                  onClearSort();
                }}
              >
                <X aria-hidden="true" />
                Clear sort
              </ContextMenuItem>
            )}
            <ContextMenuSeparator />
            <ContextMenuItem
              disabled={onMoveLeft === undefined}
              onClick={() => {
                onMoveLeft?.();
              }}
            >
              <ArrowLeft aria-hidden="true" />
              Move left
            </ContextMenuItem>
            <ContextMenuItem
              disabled={onMoveRight === undefined}
              onClick={() => {
                onMoveRight?.();
              }}
            >
              <ArrowRight aria-hidden="true" />
              Move right
            </ContextMenuItem>
            <ContextMenuItem
              disabled={onRemove === undefined}
              onClick={() => {
                onRemove?.();
              }}
            >
              <Trash2 aria-hidden="true" />
              Remove
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      )}
    </div>
  );
}
