import { Check, ChevronDown, ChevronRight } from "lucide-react";

import type { QueryMenuRow } from "../../query-menu-tree.types";
import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/** The row, whether it is picked, and what a press does. */
export interface QueryOptionProperties {
  className?: string;
  /**
   * What a branch shows at its right, such as 2/5 picked beneath it.
   */
  counts?: string | undefined;
  isPicked: boolean;
  /**
   * Draws a radio instead of a box, for a list picking one row.
   */
  isRadio: boolean;
  /**
   * Picks a leaf, or opens and closes a branch.
   */
  onPress: () => void;
  row: QueryMenuRow;
}

// 🧩 Component

/**
 * Renders one row of a menu's tree: caret, box, name with its note and links, and counts.
 */
export function QueryOption(
  properties: Readonly<QueryOptionProperties>,
): ReactNode {
  const {
    className = "hover:bg-accent flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm select-none",
    counts,
    isPicked,
    isRadio,
    onPress,
    row,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { node } = row;
  const Caret = row.isExpanded ? ChevronDown : ChevronRight;

  // 💪 Handlers
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.target === event.currentTarget && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      onPress();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-expanded={row.isBranch ? row.isExpanded : undefined}
      aria-level={row.depth + 1}
      aria-selected={row.isBranch ? undefined : isPicked}
      className={className}
      data-testid="query-option"
      onClick={onPress}
      onKeyDown={handleKeyDown}
      role="treeitem"
      style={{ paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` }}
      tabIndex={0}
    >
      {row.isBranch ? (
        <Caret
          aria-hidden="true"
          className="text-muted-foreground size-4 shrink-0"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`border-input flex size-4 shrink-0 items-center justify-center border ${isRadio ? "rounded-full" : "rounded-sm"} ${isPicked ? "bg-primary text-primary-foreground" : ""}`}
          data-state={isPicked ? "checked" : "unchecked"}
        >
          {isPicked ? <Check className="size-3" /> : null}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="min-w-0 truncate">{node.label}</span>
        {node.note === undefined ? null : (
          <span
            className="text-muted-foreground truncate text-xs"
            data-testid="query-option-note"
          >
            {node.note}
          </span>
        )}
        {node.links === undefined ? null : (
          <span className="flex gap-2 text-xs">
            {node.links.map((link) => (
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
        )}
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
  );
}
