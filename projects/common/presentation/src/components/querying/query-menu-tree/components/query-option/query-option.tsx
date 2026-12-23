import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useId } from "react";

import { hasBox, toChecked, toCounts } from "../../query-menu-tree.utilities";

import { QueryOptionBox } from "./components/query-option-box/query-option-box";
import { QueryOptionEllipsis } from "./components/query-option-ellipsis/query-option-ellipsis";
import { useQueryOptionEllipsis } from "./hooks/use-query-option-ellipsis/use-query-option-ellipsis";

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
  const leafCounts = tree.multiple ? toCounts(node, tree.picked) : undefined;
  const counts = row.isBranch ? leafCounts : undefined;
  const checked = toChecked(row, tree.picked);

  const isBlocked = tree.isBlocked(row);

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
      aria-selected={row.isBranch || tree.multiple ? undefined : isPicked}
      className={cn(
        "[&:focus-visible>div:first-child]:ring-ring outline-none [&:focus-visible>div:first-child]:ring-2",
        className,
      )}
      data-key={row.key}
      data-testid="query-option"
      data-value={node.value}
      onClick={(event) => {
        // A click inside a nested row reaches here too, but is that row's.
        if (
          event.target instanceof Element &&
          event.target.closest('[role="treeitem"]') === event.currentTarget
        ) {
          if (event.target.closest('[data-slot="query-option-box"]')) {
            tree.onCheck(row);
          } else {
            tree.onPress(row);
          }
        }
      }}
      onFocus={(event) => {
        // A nested row's focus bubbles here; only the row itself is the tab stop.
        if (event.target === event.currentTarget) {
          tree.onFocus(row.key);
        }
      }}
      onKeyDown={(event) => {
        // A key on a link, or in a nested row, is not this row's.
        if (event.target === event.currentTarget && !menu.openFromKey(event)) {
          tree.onKeyDown(event, row);
        }
      }}
      role="treeitem"
      tabIndex={tree.active === row.key ? 0 : -1}
    >
      <div
        className={cn(
          "hover:bg-accent flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm select-none",
          isBlocked && "opacity-50 hover:bg-transparent",
        )}
        style={{ paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` }}
      >
        {toMark(row, checked, tree.multiple)}
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            className="min-w-0 truncate"
            id={labelId}
          >
            {node.label}
          </span>
          {node.note === undefined ? null : (
            <span
              className="text-muted-foreground truncate text-xs"
              data-testid="query-option-note"
            >
              {node.note}
            </span>
          )}
          {toLinks(node.links)}
        </span>
        {counts === undefined ? null : (
          <span
            className="bg-muted text-muted-foreground rounded px-1 text-xs tabular-nums"
            data-testid="query-option-counts"
          >
            {counts}
          </span>
        )}
        {menu.ellipsis === undefined ? null : (
          <QueryOptionEllipsis
            ellipsis={menu.ellipsis}
            node={node}
            onOpenChange={menu.setOpen}
            open={menu.isOpen}
          />
        )}
      </div>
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

/** The ARIA state of a row besides `aria-selected`: a branch opens, a box is checked. */
function toAria(
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  multiple: boolean,
): Record<string, "mixed" | boolean> {
  const box =
    multiple && (!row.isBranch || hasBox(row.node, multiple))
      ? { "aria-checked": checked }
      : {};

  return row.isBranch ? { "aria-expanded": row.isExpanded, ...box } : box;
}

/** A row's links, which open apart from picking the row. */
function toLinks(links: QueryMenuRow["node"]["links"]): ReactNode {
  return links === undefined ? null : (
    <span className="flex gap-2 text-xs">
      {links.map((link) => (
        <a
          key={link.href}
          className="text-primary underline-offset-4 hover:underline"
          href={link.href}
          onClick={(event) => {
            event.stopPropagation();
          }}
          rel="noreferrer"
          target="_blank"
        >
          {link.label}
        </a>
      ))}
    </span>
  );
}

/** A branch's caret, or a leaf's room for one, then any radio or box. */
function toMark(
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  multiple: boolean,
): ReactNode {
  const box = (
    <QueryOptionBox
      checked={checked}
      radio={!multiple}
    />
  );

  // A leaf keeps a caret's width, so that it sits deeper than its parent.
  if (!row.isBranch) {
    return (
      <>
        <span
          aria-hidden="true"
          className="size-4 shrink-0"
        />
        {box}
      </>
    );
  }

  const Caret = row.isExpanded ? ChevronDown : ChevronRight;

  return (
    <>
      <Caret
        aria-hidden="true"
        className="text-muted-foreground size-4 shrink-0"
      />
      {hasBox(row.node, multiple) ? (
        // The padding widens what a finger can hit.
        <span
          className="-m-2 flex shrink-0 cursor-pointer p-2"
          data-slot="query-option-box"
          data-testid="query-option-box"
        >
          {box}
        </span>
      ) : null}
    </>
  );
}

/** What is said beneath an open branch while it has no rows. */
function toStatus(row: QueryMenuRow, count: number): ReactNode {
  return row.isExpanded && count === 0 && row.node.status !== undefined ? (
    <p
      className="text-muted-foreground py-1.5 pe-2 text-sm"
      style={{ paddingInlineStart: `${(row.depth + 1) * 1.25 + 0.5}rem` }}
    >
      {row.node.status}
    </p>
  ) : null;
}
