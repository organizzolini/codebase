import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useId } from "react";

import { toCounts } from "../../query-menu-tree.utilities";

import type {
  QueryMenuNestedRow,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/** A row with the rows beneath it, and what the whole tree shares. */
export interface QueryOptionProperties {
  nested: QueryMenuNestedRow;
  tree: QueryOptionTree;
}

/** What every row shares: the tab stop, the picks, and what a key or a press does. */
export interface QueryOptionTree {
  /**
   * The value of the row holding the tree's one tab stop.
   */
  active: string | undefined;
  /**
   * Whether several leaves can be picked, so a box and a check, else a radio.
   */
  multiple: boolean;
  onFocus: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>, row: QueryMenuRow) => void;
  /**
   * Picks a leaf, or opens and closes a branch.
   */
  onPress: (row: QueryMenuRow) => void;
  picked: readonly string[];
}

// 🧩 Component

/**
 * Renders one row of a menu's tree, then the rows beneath it when it is open, as its group.
 */
export function QueryOption(
  properties: Readonly<QueryOptionProperties>,
): ReactNode {
  const { nested, tree } = properties;
  const { children, row } = nested;
  const { node } = row;

  // 🪝 Hooks
  const labelId = useId();

  // 🏗 Setup
  const isPicked = tree.picked.includes(node.value);
  const counts =
    row.isBranch && tree.multiple ? toCounts(node, tree.picked) : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      {...toAria(row, isPicked, tree.multiple)}
      aria-labelledby={labelId}
      aria-level={row.depth + 1}
      aria-selected={row.isBranch || tree.multiple ? undefined : isPicked}
      className="group/option outline-none"
      data-testid="query-option"
      data-value={node.value}
      onClick={(event) => {
        // A click inside a nested row reaches here too, but is that row's.
        if (
          event.target instanceof Element &&
          event.target.closest('[role="treeitem"]') === event.currentTarget
        ) {
          tree.onPress(row);
        }
      }}
      onFocus={(event) => {
        // A nested row's focus bubbles here; only the row itself is the tab stop.
        if (event.target === event.currentTarget) {
          tree.onFocus(node.value);
        }
      }}
      onKeyDown={(event) => {
        // A key on a link, or in a nested row, is not this row's.
        if (event.target === event.currentTarget) {
          tree.onKeyDown(event, row);
        }
      }}
      role="treeitem"
      tabIndex={tree.active === node.value ? 0 : -1}
    >
      <div
        className="hover:bg-accent group-focus-visible/option:ring-ring flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm select-none group-focus-visible/option:ring-2"
        style={{ paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` }}
      >
        {toMark(row, isPicked, tree.multiple)}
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
      </div>
      {children.length === 0 ? null : (
        <div role="group">
          {children.map((child) => (
            <QueryOption
              key={child.row.node.value}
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

/** The ARIA state of a row besides `aria-selected`: a branch opens, a leaf in a multi-pick tree is checked. */
function toAria(
  row: QueryMenuRow,
  isPicked: boolean,
  multiple: boolean,
): Record<string, boolean> {
  if (row.isBranch) {
    return { "aria-expanded": row.isExpanded };
  }

  return multiple ? { "aria-checked": isPicked } : {};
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

/** A branch's caret, or a leaf's radio or box. */
function toMark(
  row: QueryMenuRow,
  isPicked: boolean,
  multiple: boolean,
): ReactNode {
  if (row.isBranch) {
    const Caret = row.isExpanded ? ChevronDown : ChevronRight;

    return (
      <Caret
        aria-hidden="true"
        className="text-muted-foreground size-4 shrink-0"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`border-input flex size-4 shrink-0 items-center justify-center border ${multiple ? "rounded-sm" : "rounded-full"} ${isPicked ? "bg-primary text-primary-foreground" : ""}`}
      data-state={isPicked ? "checked" : "unchecked"}
    >
      {isPicked ? <Check className="size-3" /> : null}
    </span>
  );
}
