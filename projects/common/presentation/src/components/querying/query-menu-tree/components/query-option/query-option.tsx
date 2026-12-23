import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useId } from "react";

import { hasBox, toChecked, toCounts } from "../../query-menu-tree.utilities";

import { QueryOptionBox } from "./components/query-option-box/query-option-box";
import { QueryOptionContent } from "./components/query-option-content/query-option-content";
import { QueryOptionEllipsis } from "./components/query-option-ellipsis/query-option-ellipsis";
import { QueryOptionInput } from "./components/query-option-input/query-option-input";
import { QueryOptionLink } from "./components/query-option-link/query-option-link";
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
  const leafCounts = tree.multiple ? toCounts(node, tree.picked) : undefined;
  const counts = row.isBranch ? leafCounts : undefined;
  const checked = toChecked(row, tree.picked);

  const isBlocked = tree.isBlocked(row);
  const hasInput = node.input !== undefined;
  // Only a leaf that can be picked is a link.
  const render =
    row.isBranch || isBlocked || hasInput ? undefined : node.render;
  const indent = { paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` };
  const content = (
    <>
      {toMark(row, checked, tree)}
      <QueryOptionContent
        counts={counts}
        labelId={labelId}
        node={node}
      >
        {render === undefined ? toLinks(node.links) : null}
        {node.input === undefined ? null : (
          <QueryOptionInput
            inert={isBlocked}
            input={node.input}
            name={node.label}
            tabbable={tree.active === row.key}
          />
        )}
      </QueryOptionContent>
    </>
  );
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
      <div
        className={cn(
          "hover:bg-accent flex min-h-11 cursor-default items-center gap-2 rounded-sm text-sm select-none",
          // A link takes the padding, so that all of it follows.
          render === undefined && "px-2 py-1",
          isBlocked && "opacity-50 hover:bg-transparent",
        )}
        style={render === undefined ? indent : undefined}
      >
        {render === undefined ? (
          content
        ) : (
          <>
            <QueryOptionLink
              render={render}
              style={indent}
            >
              {content}
            </QueryOptionLink>
            {toLinks(node.links, "pe-2")}
          </>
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

/** A row's links, which open apart from picking the row. */
function toLinks(
  links: QueryMenuRow["node"]["links"],
  className?: string,
): ReactNode {
  return links === undefined ? null : (
    <span className={cn("flex gap-2 text-xs", className)}>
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
  tree: QueryOptionTree,
): ReactNode {
  const { multiple } = tree;
  const isOff = isUnloaded(row) || tree.isCapped?.(row) === true;
  const box = (
    <QueryOptionBox
      checked={checked}
      disabled={isOff}
      radio={!multiple || row.node.radio === true}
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
        {row.node.input === undefined ? box : null}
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
          className={cn("-m-2 flex shrink-0 p-2", !isOff && "cursor-pointer")}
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
