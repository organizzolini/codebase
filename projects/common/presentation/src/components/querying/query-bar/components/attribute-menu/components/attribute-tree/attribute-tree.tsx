import { cn } from "cn";
import { Fragment, useCallback, useState } from "react";

import { AttributeRow } from "../attribute-row/attribute-row";

import type {
  Attribute,
  AttributeRowActions,
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";
import type { KeyboardEvent, ReactNode } from "react";

// 🔐 Private Constants

const ITEM = '[role="treeitem"]';

// 🔖 Type

/** The rows, what they do, and what stands in for none. */
export interface AttributeTreeProperties {
  actions: AttributeRowActions;
  className?: string | undefined;
  /** The row a search box points to. */
  highlighted?: number | undefined;
  id?: string | undefined;
  label: string;
  /** Which column this is, when it is one. */
  level?: number | undefined;
  renderRowEnd?:
    | ((attribute: Attribute, tabIndex: number) => ReactNode)
    | undefined;
  rows: readonly AttributeRowModel[];
  /** A row in place of them, as while values load; it can offer a retry. */
  status?: undefined | { onRetry?: (() => void) | undefined; text: string };
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
  view: AttributeView;
}

// 🧩 Component

/**
 * Renders rows as a tree with one tab stop, moved through by the arrow keys.
 */
export function AttributeTree(
  properties: Readonly<AttributeTreeProperties>,
): ReactNode {
  const { actions, className = "p-1", highlighted, id, label } = properties;
  const { level = 0, renderRowEnd, rows, status, toIcon, view } = properties;
  const { onLost } = actions;

  // 🪝 Hooks
  const [active, setActive] = useState<{ at: number; key: string }>();
  // Detached before the row leaves the page, while it still holds the focus.
  const itemReference = useCallback(
    (item: HTMLDivElement) => () => {
      // A link in the row may hold the focus instead of the row.
      if (item.contains(document.activeElement)) onLost(level);
    },
    [level, onLost],
  );

  // 🏗 Setup
  const keys = rows.map(({ path }) => path.join("-"));
  const expanded = rows.findIndex(({ isExpanded }) => isExpanded === true);
  const held = keys.indexOf(active?.key ?? "");
  // The active row gone, the one now in its place is the next to it.
  const near = Math.min(active?.at ?? expanded, keys.length - 1);
  const stop = Math.max(held === -1 ? near : held, 0);

  // 💪 Handlers
  const handleKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    row: AttributeRowModel,
  ): void => {
    const { currentTarget, key } = event;
    const items = [
      ...(currentTarget
        .closest('[role="tree"]')
        ?.querySelectorAll<HTMLElement>(ITEM) ?? []),
    ];
    const at = items.indexOf(currentTarget);
    const moves: Readonly<Record<string, number>> = {
      ArrowDown: at + 1,
      ArrowUp: at - 1,
      End: items.length - 1,
      Home: 0,
    };
    const move = moves[key];

    if (move !== undefined) {
      event.preventDefault();
      items[move]?.focus();
    } else if (key === "ArrowLeft") {
      event.preventDefault();
      actions.onBack(level - 1);
    } else if (key === "ArrowRight" && row.isExpanded !== undefined) {
      event.preventDefault();
      actions.onOpen(row, true);
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={label}
      aria-multiselectable="true"
      className={cn("flex flex-col", className)}
      data-testid="attribute-tree"
      id={id}
      role="tree"
      tabIndex={-1}
    >
      {status === undefined ? null : (
        <div
          ref={itemReference}
          aria-selected={undefined}
          className="text-muted-foreground focus-visible:ring-ring flex min-h-11 items-center rounded-sm px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset"
          onClick={status.onRetry}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              status.onRetry?.();
            }

            if (event.key === "ArrowLeft") actions.onBack(level - 1);
          }}
          role="treeitem"
          tabIndex={0}
        >
          {status.text}
        </div>
      )}
      {rows.map((row, position) => {
        const key = row.path.join("-");

        return (
          <Fragment key={key}>
            {row.heading === undefined ? null : (
              <div
                className="text-muted-foreground px-2 pt-2 pb-1 text-xs font-medium"
                data-testid="value-section"
                role="presentation"
              >
                {row.heading}
              </div>
            )}
            <AttributeRow
              end={renderRowEnd?.(row.attribute, position === stop ? 0 : -1)}
              highlighted={highlighted === position}
              icon={toIcon?.(row.attribute)}
              id={id === undefined ? undefined : `${id}-${key}`}
              itemReference={itemReference}
              onFocus={() => {
                setActive({ at: position, key });
              }}
              onKeyDown={(event) => {
                handleKeyDown(event, row);
              }}
              onOpen={(byKey) => {
                actions.onOpen(row, byKey);
              }}
              onTick={() => {
                actions.onTick(row);
              }}
              row={row}
              tabIndex={position === stop ? 0 : -1}
              view={view}
            />
          </Fragment>
        );
      })}
    </div>
  );
}
