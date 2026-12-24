import { nestRows } from "../../query-menu-tree.utilities";
import { QueryOption } from "../query-option/query-option";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** The rows drawn, what they share, and what is said. */
export interface QueryMenuListProperties {
  className?: string | undefined;
  /**
   * Why some rows cannot be picked, when some cannot.
   */
  reason?: string | undefined;
  rows: readonly QueryMenuRow[];
  /**
   * Said when there are no rows.
   */
  status?: string | undefined;
  tree: QueryOptionTree;
  treeReference?: Reference<HTMLDivElement> | undefined;
}

// 🧩 Component

/**
 * Renders a menu's tree of rows, under why any of them cannot be picked.
 */
export function QueryMenuList(
  properties: Readonly<QueryMenuListProperties>,
): ReactNode {
  const {
    className = "contents",
    reason,
    rows,
    status = "No results",
    tree,
    treeReference,
  } = properties;

  // 🪝 Hooks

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
      {/* Always mounted: screen readers skip a region that arrives with its text. */}
      <p
        className={
          reason
            ? "text-muted-foreground border-b px-3 py-1.5 text-sm"
            : "sr-only"
        }
        role="status"
      >
        {reason}
      </p>
      <div
        ref={treeReference}
        aria-multiselectable={tree.multiple || undefined}
        className="max-h-[min(40rem,75vh)] overflow-y-auto p-1"
        id={tree.idPrefix}
        role="tree"
        tabIndex={-1}
      >
        {rows.length === 0 ? (
          <p className="text-muted-foreground px-2 py-1.5 text-sm">{status}</p>
        ) : null}
        {nestRows(rows).map((nested) => (
          <QueryOption
            key={nested.row.key}
            nested={nested}
            tree={tree}
          />
        ))}
      </div>
    </div>
  );
}

// 🔏 Private Functions
