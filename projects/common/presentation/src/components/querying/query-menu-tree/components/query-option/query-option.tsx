import { cn } from "cn";
import { useId } from "react";

import { hasBox, toChecked, toCounts } from "../../query-menu-tree.utilities";

import { QueryOptionLine } from "./components/query-option-line/query-option-line";
import { useQueryOptionEllipsis } from "./hooks/use-query-option-ellipsis/use-query-option-ellipsis";
import { useQueryOptionHandlers } from "./hooks/use-query-option-handlers/use-query-option-handlers";

import type {
  QueryMenuNestedRow,
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A row, its nested rows, and what the tree shares. */
export interface QueryOptionProperties {
  className?: string | undefined;
  nested: QueryMenuNestedRow;
  tree: QueryOptionTree;
}

// 🧩 Component

/**
 * Renders one row of a menu's tree, then the rows beneath it when it is open, as its group.
 */
export function QueryOption(
  properties: Readonly<QueryOptionProperties>,
): ReactNode {
  const { className, nested, tree } = properties;
  const { children, row } = nested;
  const { node } = row;

  // 🪝 Hooks
  const labelId = useId();
  const menu = useQueryOptionEllipsis(row, tree.ellipsis);

  // 🏗 Setup
  const isPicked = tree.picked.includes(node.value);
  const pickedCounts = toCounts(node, tree.picked);
  const counts = row.isBranch && tree.multiple ? pickedCounts : undefined;
  const checked = toChecked(row, tree.picked, pickedCounts);

  const isBlocked = tree.isBlocked(row);
  const hasInput = node.input !== undefined;
  // Only a leaf that can be picked is a link.
  const render =
    row.isBranch || isBlocked || hasInput ? undefined : node.render;
  const handlers = useQueryOptionHandlers(row, tree, {
    isLink: render !== undefined,
    openMenuFromKey: menu.openFromKey,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      {...toAria(row, checked, tree.multiple)}
      aria-disabled={isBlocked || undefined}
      aria-labelledby={labelId}
      aria-level={row.depth + 1}
      aria-selected={
        row.isBranch || tree.multiple || hasInput ? undefined : isPicked
      }
      className={cn(
        "[&:focus-visible>div:first-child]:ring-ring outline-none [&:focus-visible>div:first-child]:ring-2",
        className,
      )}
      data-key={row.key}
      data-testid="query-option"
      data-value={node.value}
      {...handlers}
      role="treeitem"
      tabIndex={tree.active === row.key ? 0 : -1}
    >
      <QueryOptionLine
        checked={checked}
        counts={counts}
        isBlocked={isBlocked}
        labelId={labelId}
        menu={menu}
        render={render}
        row={row}
        tree={tree}
      />
      {toStatus(row, children.length)}
      {children.length === 0 ? null : (
        <div role="group">
          {children.map((child) => (
            <QueryOption
              key={child.row.key}
              nested={child}
              tree={tree}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// 🔏 Private Functions

/** Whether a box stands for leaves that have not arrived. */
function isUnloaded({ node }: QueryMenuRow): boolean {
  return node.checkable === "leaves" && node.children === undefined;
}

/** The ARIA state of a row besides `aria-selected`: a branch opens, a box is checked. */
function toAria(
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  multiple: boolean,
): Record<string, "mixed" | boolean> {
  const isCheckable = row.isBranch
    ? hasBox(row.node, multiple) && !isUnloaded(row)
    : row.node.input === undefined;
  const box = multiple && isCheckable ? { "aria-checked": checked } : {};

  return row.isBranch ? { "aria-expanded": row.isExpanded, ...box } : box;
}

/** What is said beneath an open branch while it has no rows, or is lazy. */
function toStatus(row: QueryMenuRow, count: number): ReactNode {
  return row.isExpanded &&
    (count === 0 || row.node.lazy === true) &&
    row.node.status !== undefined ? (
    <p
      className="text-muted-foreground py-1.5 pe-2 text-sm"
      style={{ paddingInlineStart: `${(row.depth + 1) * 1.25 + 0.5}rem` }}
    >
      {row.node.status}
    </p>
  ) : null;
}
