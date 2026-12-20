import { ChevronsDown } from "lucide-react";

import { useTableGroupRow } from "../../hooks/use-table-group-row/use-table-group-row";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";

import type { TableRowModel } from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A row showing more of a list, and its handler. */
export interface TableMoreRowProperties {
  className?: string;
  onMore?: ((listId: string, shown: number) => void) | undefined;
  row: Extract<TableRowModel, { kind: "more" }>;
}

// 🧩 Component

/**
 * Renders one button across its row that loads a list's next page when pressed.
 */
export function TableMoreRow(
  properties: Readonly<TableMoreRowProperties>,
): ReactNode {
  const { className, onMore, row } = properties;

  // 🪝 Hooks
  const { getGroupIndent } = useTableGroupRow();

  // 🏗 Setup
  const { groupId, next, shown, total } = row;
  const text = `1 to ${String(shown)} of ${String(total)}, load ${String(next)} more`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-more-row"
    >
      <button
        aria-label={text}
        className="flex h-9 w-full cursor-pointer items-center px-2 text-left"
        onClick={() => {
          onMore?.(groupId, shown);
        }}
        type="button"
      >
        <span
          className={`${PILL_CLASS_NAME} text-sm font-medium`}
          style={{ marginLeft: getGroupIndent(row.depth) }}
        >
          <ChevronsDown aria-hidden="true" />
          {text}
        </span>
      </button>
    </div>
  );
}
