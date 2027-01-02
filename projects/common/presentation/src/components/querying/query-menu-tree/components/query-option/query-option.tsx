import { cn } from "cn";
import { Fragment, useId } from "react";

import { useMenuRows } from "../../hooks/use-menu-rows/use-menu-rows";
import { useMenuValues } from "../../hooks/use-menu-values/use-menu-values";
import { QueryMenuHeading } from "../query-menu-heading/query-menu-heading";

import { QueryOptionLine } from "./components/query-option-line/query-option-line";
import { useQueryOptionHandlers } from "./hooks/use-query-option-handlers/use-query-option-handlers";

import type { UseMenuRowsResult } from "../../hooks/use-menu-rows/use-menu-rows.types";
import type { UseMenuValuesResult } from "../../hooks/use-menu-values/use-menu-values.types";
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
  const { canPick, hasBox, toChecked, toCounts } = useMenuValues();
  const { toRowId } = useMenuRows();
  const labelId = useId();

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
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      {...toAttributes(row, checked, {
        canPick,
        hasBox,
        multiple: tree.multiple,
        ownsColumn: tree.columns === true && (node.children ?? []).length > 0,
        prefix: tree.idPrefix ?? labelId,
        toRowId,
      })}
      aria-describedby={
        node.input?.kind === "content" ? `${labelId}-content` : undefined
      }
      aria-disabled={isBlocked || undefined}
      aria-labelledby={labelId}
      aria-level={row.depth + 1}
      aria-selected={
        row.isBranch || tree.multiple || !canPick(node) ? undefined : isPicked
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
        render={render}
        row={row}
        tree={tree}
      />
      {children.length === 0 ? null : (
        <div role="group">
          {children.map((child) => (
            <Fragment key={child.row.key}>
              <QueryMenuHeading
                depth={child.row.depth}
                row={child.row}
              />
              <QueryOption
                nested={child}
                tree={tree}
              />
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

// 🔏 Private Functions

/** A row's id, and whether it opens as a branch or is checked. */
function toAttributes(
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  {
    canPick,
    hasBox,
    multiple,
    ownsColumn,
    prefix,
    toRowId,
  }: Readonly<{
    canPick: UseMenuValuesResult["canPick"];
    hasBox: UseMenuValuesResult["hasBox"];
    multiple: boolean;
    /** Whether the rows it opens are in the next column, not beneath it. */
    ownsColumn: boolean;
    prefix: string;
    toRowId: UseMenuRowsResult["toRowId"];
  }>,
): Record<string, boolean | string> {
  const isCheckable = row.isBranch
    ? hasBox(row.node, multiple)
    : canPick(row.node);
  const box = multiple && isCheckable ? { "aria-checked": checked } : {};
  const own = { id: toRowId(prefix, row.key), ...box };

  if (!row.isBranch) return own;

  const column =
    ownsColumn && row.isExpanded ? { "aria-owns": `${own.id}-column` } : {};

  return { "aria-expanded": row.isExpanded, ...column, ...own };
}
