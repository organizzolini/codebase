import { Fragment } from "react";

import { useMenuRows } from "../../hooks/use-menu-rows/use-menu-rows";
import { QueryMenuHeading } from "../query-menu-heading/query-menu-heading";
import { QueryOption } from "../query-option/query-option";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode, RefObject as ReferenceObject } from "react";

// 🔖 Type

/** The rows open, and what every column shares. */
export interface QueryMenuColumnsProperties {
  className?: string | undefined;
  rows: readonly QueryMenuRow[];
  tree: QueryOptionTree & { idPrefix: string };
  treeReference: ReferenceObject<HTMLDivElement | null>;
}

// 🧩 Component

/**
 * Renders a menu's rows in columns, each open branch's beside it, sharing a narrow menu's width so that it never scrolls sideways.
 */
export function QueryMenuColumns(
  properties: Readonly<QueryMenuColumnsProperties>,
): ReactNode {
  const { className = "flex", rows, tree, treeReference } = properties;

  // 🪝 Hooks
  const { listColumns, toRowId } = useMenuRows();

  // 🏗 Setup
  const columns = listColumns(rows);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={treeReference}
      aria-multiselectable={tree.multiple || undefined}
      className={className}
      data-testid="query-menu-columns"
      id={tree.idPrefix}
      role="tree"
      tabIndex={-1}
    >
      {columns.map(({ branch, rows: column }) => (
        <div
          key={branch?.key ?? ""}
          aria-label={branch?.node.label}
          className="max-h-[min(40rem,75vh)] w-64 min-w-0 grow overflow-y-auto border-s p-1 first:border-s-0"
          data-slot="menu-column"
          id={branch && `${toRowId(tree.idPrefix, branch.key)}-column`}
          role={branch && "group"}
        >
          {column.map((row) => (
            <Fragment key={row.key}>
              <QueryMenuHeading row={row} />
              <QueryOption
                nested={{ children: [], row }}
                tree={tree}
              />
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
