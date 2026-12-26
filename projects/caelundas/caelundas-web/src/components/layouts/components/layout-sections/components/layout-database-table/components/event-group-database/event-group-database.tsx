import { ChevronDown, ChevronRight } from "lucide-react";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { useTableGroupRow } from "../../hooks/use-table-group-row/use-table-group-row";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A group's data, the column to show, and open-close handler. */
export interface EventGroupDatabaseProperties {
  className?: string;
  column: TableColumn;
  /**
   * The column's place in the table, which picks its count.
   */
  index: number;
  levelIcons?: readonly (string | undefined)[] | undefined;
  /**
   * Colors by group id; absent when colors are off.
   */
  nodeColors?: ReadonlyMap<string, string> | undefined;
  onToggle?: ((id: string) => void) | undefined;
  row: Extract<TableRowModel, { kind: "group" }>;
}

// 🧩 Component

/**
 * Renders what a column shows of a group, in a cell of its row.
 */
export function EventGroupDatabase(
  properties: Readonly<EventGroupDatabaseProperties>,
): ReactNode {
  const {
    className,
    column,
    index,
    levelIcons = [],
    nodeColors,
    onToggle,
    row,
  } = properties;

  // 🪝 Hooks
  const { getGroupIndent, getGroupTint } = useTableGroupRow();

  // 🏗 Setup
  const Chevron = row.expanded ? ChevronDown : ChevronRight;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-group-database"
    >
      {column.kind === "group" ? (
        <button
          aria-expanded={row.expanded}
          className={`${PILL_CLASS_NAME} cursor-pointer text-sm font-medium`}
          onClick={() => {
            onToggle?.(row.id);
          }}
          style={{
            ...getGroupTint(nodeColors, row.node),
            marginLeft: getGroupIndent(row.depth),
          }}
          type="button"
        >
          <Chevron aria-hidden="true" />
          <AttributeLead
            icon={levelIcons[row.node.level]}
            id={row.node.key ?? undefined}
            label={row.node.label}
          />
          {row.node.label}
        </button>
      ) : null}
      {column.kind !== "group" && (row.columnCounts[index] ?? 0) > 0 ? (
        <span
          className={`${PILL_CLASS_NAME} text-xs`}
          data-testid="table-group-count"
        >
          {row.columnCounts[index]} distinct
        </span>
      ) : null}
    </div>
  );
}
