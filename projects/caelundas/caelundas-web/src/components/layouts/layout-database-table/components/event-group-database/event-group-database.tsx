import { ChevronDown, ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { TableCell, TableRow } from "@codebase/presentation";

import { useTableGroupRow } from "../../../../../hooks/layout-database-table/use-table-group-row/use-table-group-row";
import { useTableGroups } from "../../../../../hooks/layout-database-table/use-table-groups/use-table-groups";
import { TagLead } from "../../../../tags/tag-lead/tag-lead";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A group row's data, columns, zone, and open-close handler. */
export interface EventGroupDatabaseProperties {
  className?: string;
  columns: readonly TableColumn[];
  levelIcons?: readonly (string | undefined)[] | undefined;
  /**
   * Colors by group id; absent when colors are off.
   */
  nodeColors?: ReadonlyMap<string, string> | undefined;
  onToggle?: ((id: string) => void) | undefined;
  row: Extract<TableRowModel, { kind: "group" }>;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a group as a row with a cell per column: the group column holds its pill, the rest count distinct values.
 */
export function EventGroupDatabase(
  properties: Readonly<EventGroupDatabaseProperties>,
): ReactNode {
  const {
    className,
    columns,
    levelIcons = [],
    nodeColors,
    onToggle,
    row,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { getGroupCounts } = useTableGroups();
  const { getGroupHeight, getGroupIndent, getGroupTint, getGroupTop } =
    useTableGroupRow();
  const counts = useMemo(
    () => getGroupCounts(row.node, columns, timeZone),
    [columns, row.node, timeZone, getGroupCounts],
  );

  // 🏗 Setup
  const Chevron = row.expanded ? ChevronDown : ChevronRight;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <TableRow
      className={`sticky z-[5] hover:bg-transparent has-aria-expanded:bg-transparent ${className ?? ""}`}
      data-depth={row.depth}
      data-testid="event-group-database"
      style={{ height: getGroupHeight(), top: getGroupTop(row.depth) }}
    >
      {columns.map((column, index) => (
        <TableCell
          key={column.id}
          className="py-0"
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
              <TagLead
                icon={levelIcons[row.node.level]}
                id={row.node.key ?? undefined}
                label={row.node.label}
              />
              {row.node.label}
            </button>
          ) : null}
          {column.kind !== "group" && (counts[index] ?? 0) > 0 ? (
            <span
              className={`${PILL_CLASS_NAME} text-xs`}
              data-testid="table-group-count"
            >
              {counts[index]} distinct
            </span>
          ) : null}
        </TableCell>
      ))}
    </TableRow>
  );
}
