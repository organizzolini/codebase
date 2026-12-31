import { Fragment } from "react";

import { useMenuRows } from "../../hooks/use-menu-rows/use-menu-rows";
import { QueryMenuHeading } from "../query-menu-heading/query-menu-heading";
import { QueryOption } from "../query-option/query-option";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** The rows drawn, and what they share. */
export interface QueryMenuListProperties {
  className?: string | undefined;
  rows: readonly QueryMenuRow[];
  tree: QueryOptionTree;
  treeReference: Reference<HTMLDivElement>;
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
    treeReference,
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
      ref={treeReference}
      aria-multiselectable={tree.multiple || undefined}
      className={className}
      data-testid="query-menu-list"
      id={tree.idPrefix}
      role="tree"
      tabIndex={-1}
    >
      {rows.length === 0 ? (
        <p className="text-muted-foreground px-2 py-1.5 text-sm">No results</p>
      ) : null}
      {nestRows(rows).map((nested) => (
        <Fragment key={nested.row.key}>
          <QueryMenuHeading row={nested.row} />
          <QueryOption
            nested={nested}
            tree={tree}
          />
        </Fragment>
      ))}
    </div>
  );
}
