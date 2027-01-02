import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";

import { useMenuValues } from "../../../../hooks/use-menu-values/use-menu-values";
import { QueryOptionBox } from "../query-option-box/query-option-box";
import { QueryOptionLink } from "../query-option-link/query-option-link";

import { QueryOptionButtons } from "./components/query-option-buttons/query-option-buttons";
import { QueryOptionColor } from "./components/query-option-color/query-option-color";
import { QueryOptionSlider } from "./components/query-option-slider/query-option-slider";
import { useInputTabStop } from "./hooks/use-input-tab-stop/use-input-tab-stop";

import type { UseMenuValuesResult } from "../../../../hooks/use-menu-values/use-menu-values.types";
import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../../../query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A row, its state, and what the tree shares. */
export interface QueryOptionLineProperties {
  checked: "mixed" | boolean;
  className?: string | undefined;
  counts: string | undefined;
  isBlocked: boolean;
  labelId: string;
  /** The element a linked row is drawn inside. */
  render: QueryMenuRow["node"]["render"];
  row: QueryMenuRow;
  tree: QueryOptionTree;
}

// 🧩 Component

/**
 * Renders a row's own line: its mark, icon, name, note, input, trailing text or count, and links.
 */
export function QueryOptionLine(
  properties: Readonly<QueryOptionLineProperties>,
): ReactNode {
  const { checked, className, counts, isBlocked, labelId } = properties;
  const { render, row, tree } = properties;
  const { node } = row;

  // 🪝 Hooks
  const { canPick, hasBox } = useMenuValues();
  const slot = useInputTabStop(tree.active === row.key);

  // 🏗 Setup
  const isColumn = tree.columns === true;
  const depth = isColumn ? 0 : row.depth;
  const indent = { paddingInlineStart: `${depth * 1.25 + 0.5}rem` };
  const content = (
    <>
      {toMark(row, checked, { canPick, hasBox, tree })}
      {node.icon === undefined ? null : (
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center [&_svg]:size-4"
        >
          {node.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className="min-w-0 truncate"
          id={labelId}
        >
          {node.label}
        </span>
        {node.note === undefined ? null : (
          <span
            className={cn(
              "text-muted-foreground text-xs",
              // A column is too narrow for a note on one line.
              isColumn ? "break-words" : "truncate",
            )}
            data-testid="query-option-note"
          >
            {node.note}
          </span>
        )}
        {render === undefined ? toLinks(node.links) : null}
        {node.input === undefined ? null : (
          <div
            ref={slot}
            className="flex w-fit max-w-full py-1"
            data-slot="query-option-input"
            data-testid="query-option-input"
            id={`${labelId}-content`}
            inert={isBlocked}
          >
            {node.input.kind === "buttons" ? (
              <QueryOptionButtons input={node.input} />
            ) : null}
            {node.input.kind === "color" ? (
              <QueryOptionColor
                input={node.input}
                name={node.label}
              />
            ) : null}
            {node.input.kind === "content" ? node.input.content : null}
            {node.input.kind === "slider" ? (
              <QueryOptionSlider
                input={node.input}
                name={node.label}
              />
            ) : null}
          </div>
        )}
      </span>
      {toTrailing(node.trailing, counts)}
      {isColumn && row.isBranch ? (
        <ChevronRight
          aria-hidden="true"
          className="text-muted-foreground size-4 shrink-0"
        />
      ) : null}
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
        isColumn && row.isExpanded && "bg-accent",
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

/** A branch's caret, or a leaf's room for one, then any radio or box. A column has neither. */
function toMark(
  row: QueryMenuRow,
  checked: "mixed" | boolean,
  {
    canPick,
    hasBox,
    tree,
  }: Readonly<
    Pick<UseMenuValuesResult, "canPick" | "hasBox"> & {
      tree: QueryOptionTree;
    }
  >,
): ReactNode {
  const { columns = false, multiple } = tree;
  const isOff = tree.isCapped?.(row) === true;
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
        {columns ? null : (
          <span
            aria-hidden="true"
            className="size-4 shrink-0"
          />
        )}
        {canPick(row.node) ? box : null}
      </>
    );
  }

  const Caret = row.isExpanded ? ChevronDown : ChevronRight;

  return (
    <>
      {columns ? null : (
        <Caret
          aria-hidden="true"
          className="text-muted-foreground size-4 shrink-0"
        />
      )}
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

/** A row's trailing text, else its picked count. */
function toTrailing(
  trailing: string | undefined,
  counts: string | undefined,
): ReactNode {
  if (trailing !== undefined) {
    return (
      <span
        className="text-muted-foreground shrink-0 text-xs"
        data-testid="query-option-trailing"
      >
        {trailing}
      </span>
    );
  }

  return counts === undefined ? null : (
    <span
      className="bg-muted text-muted-foreground rounded px-1 text-xs tabular-nums"
      data-testid="query-option-counts"
    >
      {counts}
    </span>
  );
}
