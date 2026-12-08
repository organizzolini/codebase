import { QueryOptionInput } from "../query-option-input/query-option-input";

import { QueryOptionControl } from "./components/query-option-control/query-option-control";
import { QueryOptionCounts } from "./components/query-option-counts/query-option-counts";
import { QueryOptionEllipsis } from "./components/query-option-ellipsis/query-option-ellipsis";
import { QueryOptionExpandButton } from "./components/query-option-expand-button/query-option-expand-button";
import { QueryOptionName } from "./components/query-option-name/query-option-name";
import { QueryOptionNote } from "./components/query-option-note/query-option-note";
import { QueryOptionSymbol } from "./components/query-option-symbol/query-option-symbol";
import { INPUT_SLOT } from "./query-option.constants";

import type { QueryMenuRow } from "../../../../../hooks/query/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuRowModel } from "../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";

// 🔖 Type

/** The row, what it draws beyond its name, and its presses. */
export interface QueryOptionProperties {
  className?: string;
  /**
   * Whether the keyboard's highlight is on the row.
   */
  isHighlighted?: boolean;
  /**
   * What the row draws beyond its name: control, counts and ellipsis.
   */
  model: QueryMenuRowModel;
  onHighlight?: (() => void) | undefined;
  /**
   * Picks the row, else opens or closes it when a branch.
   */
  onPress: () => void;
  onToggleOpen: () => void;
  row: QueryMenuRow;
  /**
   * What the row's ellipsis does with the tags beneath it: Group, Sort, Select or Filter.
   */
  verb?: string | undefined;
}

// 🧩 Component

/**
 * Renders one row of a menu's tree: caret, control, symbol, name with its note, counts and ellipsis.
 */
export function QueryOption(
  properties: Readonly<QueryOptionProperties>,
): ReactNode {
  const {
    className = "hover:bg-accent data-[highlighted=true]:bg-accent flex min-h-8 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm select-none data-[disabled=true]:opacity-50",
    isHighlighted = false,
    model,
    onHighlight,
    onPress,
    onToggleOpen,
    row,
    verb,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { node } = row;
  const isDisabled = node.disabled === true;

  // 💪 Handlers
  // What happens inside the row's input, or in a panel it portals out, is its own, never a press.
  const handleClick = (event: MouseEvent): void => {
    const { currentTarget, target } = event;

    if (
      !isDisabled &&
      target instanceof Node &&
      currentTarget.contains(target) &&
      !(target instanceof Element && target.closest(INPUT_SLOT))
    ) {
      onPress();
    }
  };
  const handleKeyDown = (event: KeyboardEvent): void => {
    const { currentTarget, target } = event;

    if (
      !(target instanceof Node) ||
      !currentTarget.contains(target) ||
      (target instanceof Element && target.closest(INPUT_SLOT))
    ) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!isDisabled) {
        onPress();
      }
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-checked={
        model.control?.state === "indeterminate" ? "mixed" : undefined
      }
      aria-disabled={isDisabled || undefined}
      aria-expanded={row.isBranch ? row.isExpanded : undefined}
      aria-level={row.depth + 1}
      aria-selected={model.isPicked}
      className={className}
      data-disabled={isDisabled}
      data-highlighted={isHighlighted}
      data-testid="query-option"
      data-value={node.value}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseDown={(event: MouseEvent) => {
        // The row keeps the search box's focus, but an input inside takes it.
        const { currentTarget, target } = event;

        if (
          target instanceof Node &&
          currentTarget.contains(target) &&
          !(target instanceof Element && target.closest(INPUT_SLOT))
        ) {
          event.preventDefault();
        }
      }}
      onMouseEnter={onHighlight}
      role="treeitem"
      style={{ paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` }}
      tabIndex={-1}
    >
      <QueryOptionExpandButton
        isBranch={row.isBranch}
        isExpanded={row.isExpanded}
        name={node.label}
        onToggle={onToggleOpen}
      />
      <QueryOptionControl
        control={model.control}
        name={node.label}
      />
      <QueryOptionSymbol symbol={node.icon} />
      <span className="flex min-w-0 flex-1 flex-col">
        <QueryOptionName name={node.label} />
        <QueryOptionNote note={node.description} />
        <QueryOptionInput
          className="mt-1"
          input={model.input}
          name={node.label}
        />
      </span>
      <QueryOptionCounts text={model.counts} />
      <QueryOptionEllipsis
        ellipsis={model.ellipsis}
        name={node.label}
        verb={verb}
      />
    </div>
  );
}
