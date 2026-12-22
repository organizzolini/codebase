import { LayoutGroupPlaceholder } from "../../../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { MemoMoreRow } from "../../../../table-rows.constants";

import type { TableRowModel } from "../../../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The row spanning every column, its class names, and what it draws.
 */
export interface TableSpanRowProperties {
  className?: string;
  /** Loads another page of the list the row follows. */
  more?: ((listId: string, shown: number) => void) | undefined;
  row: Extract<TableRowModel, { kind: "more" | "placeholder" }>;
}

// 🧩 Component

/**
 * Draws a row across a table's columns: the button that loads more, or the placeholders of a group still loading.
 */
export function TableSpanRow(
  properties: Readonly<TableSpanRowProperties>,
): ReactNode {
  const { className = "contents", more, row } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-span-row"
    >
      {row.kind === "more" ? (
        <MemoMoreRow
          onMore={more}
          row={row}
        />
      ) : (
        <LayoutGroupPlaceholder
          count={1}
          shape={row.contents === "events" ? "event-row" : "row"}
        />
      )}
    </div>
  );
}
