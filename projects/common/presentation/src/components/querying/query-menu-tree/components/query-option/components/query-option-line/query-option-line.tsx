import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";

import { hasBox, isUnloaded } from "../../../../query-menu-tree.utilities";
import { QueryOptionBox } from "../query-option-box/query-option-box";
import { QueryOptionContent } from "../query-option-content/query-option-content";
import { QueryOptionEllipsis } from "../query-option-ellipsis/query-option-ellipsis";
import { QueryOptionInput } from "../query-option-input/query-option-input";
import { QueryOptionLink } from "../query-option-link/query-option-link";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../../../query-menu-tree.types";
import type { UseQueryOptionEllipsisResult } from "../../hooks/use-query-option-ellipsis/use-query-option-ellipsis.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A row, its state, and what the tree shares. */
export interface QueryOptionLineProperties {
  checked: "mixed" | boolean;
  className?: string | undefined;
  counts: string | undefined;
  isBlocked: boolean;
  labelId: string;
  menu: UseQueryOptionEllipsisResult;
  /** The element a linked row is drawn inside. */
  render: QueryMenuRow["node"]["render"];
  row: QueryMenuRow;
  tree: QueryOptionTree;
}

// 🧩 Component

/**
 * Renders a row's own line: its mark, what it says, its links and its ellipsis menu.
 */
export function QueryOptionLine(
  properties: Readonly<QueryOptionLineProperties>,
): ReactNode {
  const { checked, className, counts, isBlocked, labelId, menu } = properties;
  const { render, row, tree } = properties;
  const { node } = row;

  // 🪝 Hooks

  // 🏗 Setup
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

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={cn(
        "hover:bg-accent flex min-h-11 cursor-default items-center gap-2 rounded-sm text-sm select-none",
        // A link takes the padding, so that all of it follows.
        render === undefined && "px-2 py-1",
        isBlocked && "opacity-50 hover:bg-transparent",
        "data-highlighted:bg-accent data-highlighted:ring-ring data-highlighted:ring-2 data-highlighted:ring-inset",
        className,
      )}
      data-highlighted={tree.highlighted === row.key || undefined}
      data-testid="query-option-line"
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
  );
}

// 🔏 Private Functions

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
  const isOff = isUnloaded(row.node) || tree.isCapped?.(row) === true;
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
