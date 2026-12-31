import { useMenuRows } from "../../hooks/use-menu-rows/use-menu-rows";
import { QueryOption } from "../query-option/query-option";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The rows drawn, and what they share. */
export interface QueryMenuListProperties {
  className?: string | undefined;
  rows: readonly QueryMenuRow[];
  tree: QueryOptionTree;
}

// 🧩 Component

/**
 * Renders a menu's rows in one list, each open branch's nested under it.
 */
export function QueryMenuList(
  properties: Readonly<QueryMenuListProperties>,
): ReactNode {
  const {
    className = "max-h-[min(40rem,75vh)] overflow-y-auto p-1",
    rows,
    tree,
  } = properties;

  // 🪝 Hooks
  const { nestRows } = useMenuRows();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-menu-list"
    >
      {rows.length === 0 ? (
        <p className="text-muted-foreground px-2 py-1.5 text-sm">No results</p>
      ) : null}
      {nestRows(rows).map((nested) => (
        <QueryOption
          key={nested.row.key}
          nested={nested}
          tree={tree}
        />
      ))}
    </div>
  );
}
