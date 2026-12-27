import { cn } from "cn";
import { useId } from "react";

import { QueryOptionLine } from "./components/query-option-line/query-option-line";
import { useQueryOptionEllipsis } from "./hooks/use-query-option-ellipsis/use-query-option-ellipsis";
import { useQueryOptionHandlers } from "./hooks/use-query-option-handlers/use-query-option-handlers";

import type {
  QueryMenuNestedRow,
  QueryMenuRow,
  QueryOptionTree,
} from "../../query-menu-tree.types";
import type { ReactNode } from "react";
import { useMenuValues } from "../../hooks/use-menu-values/use-menu-values";
import { useOptionChecks } from "./hooks/use-option-checks/use-option-checks";
import { useMenuRows } from "../../hooks/use-menu-rows/use-menu-rows";
import type { UseMenuValuesResult } from "../../hooks/use-menu-values/use-menu-values.types";
import type { UseMenuRowsResult } from "../../hooks/use-menu-rows/use-menu-rows.types";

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
  const { hasBox, isUnloaded } = useMenuValues();
  const { toChecked, toCounts } = useOptionChecks();
  const { toRowId } = useMenuRows();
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
      {...toAttributes(hasBox, isUnloaded, toRowId, row, checked, {
        multiple: tree.multiple,
        prefix: tree.idPrefix ?? labelId,
      })}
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
      {toStatus(row)}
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

/** A row's id, and whether it opens as a branch or is checked. */
function toAttributes(
  hasBox: UseMenuValuesResult["hasBox"],
  isUnloaded: UseMenuValuesResult["isUnloaded"],
  toRowId: UseMenuRowsResult["toRowId"],
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  { multiple, prefix }: Readonly<{ multiple: boolean; prefix: string }>,
): Record<string, boolean | string> {
  const isCheckable = row.isBranch
    ? hasBox(row.node, multiple) && !isUnloaded(row.node)
    : row.node.input === undefined;
  const box = multiple && isCheckable ? { "aria-checked": checked } : {};
  const own = { id: toRowId(prefix, row.key), ...box };

  return row.isBranch ? { "aria-expanded": row.isExpanded, ...own } : own;
}

/** What is said beneath an open branch, above any rows it has. */
function toStatus(row: QueryMenuRow): ReactNode {
  return row.isExpanded && row.node.status !== undefined ? (
    <p
      className="text-muted-foreground py-1.5 pe-2 text-sm"
      style={{ paddingInlineStart: `${(row.depth + 1) * 1.25 + 0.5}rem` }}
    >
      {row.node.status}
    </p>
  ) : null;
}
