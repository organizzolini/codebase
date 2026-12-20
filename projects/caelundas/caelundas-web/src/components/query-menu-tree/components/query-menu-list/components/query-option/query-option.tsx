import { QueryOptionInput } from "../../../query-option-input/query-option-input";

import { QueryOptionControl } from "./components/query-option-control/query-option-control";
import { QueryOptionCounts } from "./components/query-option-counts/query-option-counts";
import { QueryOptionEllipsis } from "./components/query-option-ellipsis/query-option-ellipsis";
import { QueryOptionExpandButton } from "./components/query-option-expand-button/query-option-expand-button";
import { QueryOptionName } from "./components/query-option-name/query-option-name";
import { QueryOptionNote } from "./components/query-option-note/query-option-note";
import { QueryOptionSymbol } from "./components/query-option-symbol/query-option-symbol";
import { QueryOptionLink } from "./query-option-link";
import { INPUT_SLOT, ROW_CLASS_NAME } from "./query-option.constants";

import type { QueryMenuRow } from "../../../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuRowModel } from "../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";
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
    className = ROW_CLASS_NAME,
    isHighlighted,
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
  const handleKeyDown = (event: KeyboardEvent): void => {
    const { currentTarget, key, target } = event;

    if (
      target instanceof Node &&
      currentTarget.contains(target) &&
      !(target instanceof Element && target.closest(INPUT_SLOT)) &&
      (key === "Enter" || key === " ")
    ) {
      event.preventDefault();
      if (!isDisabled) {
        onPress();
      }
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (model.search !== undefined) {
    return (
      <div
        className={properties.className ?? "contents"}
        data-testid="query-option"
      >
        <QueryOptionLink
          isHighlighted={Boolean(isHighlighted)}
          model={model}
          onHighlight={onHighlight}
          onPress={onPress}
          row={row}
        />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      aria-checked={
        model.control?.state === "indeterminate" ? "mixed" : undefined
      }
      aria-disabled={isDisabled}
      aria-expanded={row.isBranch ? row.isExpanded : undefined}
      aria-level={row.depth + 1}
      aria-selected={model.isPicked}
      className={className}
      data-disabled={isDisabled}
      data-highlighted={Boolean(isHighlighted)}
      data-testid="query-option"
      data-value={node.value}
      onClick={({ currentTarget, target }: MouseEvent) => {
        if (
          !isDisabled &&
          target instanceof Node &&
          currentTarget.contains(target) &&
          !(target instanceof Element && target.closest(INPUT_SLOT))
        ) {
          onPress();
        }
      }}
      onKeyDown={handleKeyDown}
      onMouseDown={(event: MouseEvent) => {
        if (
          event.target instanceof Node &&
          event.currentTarget.contains(event.target) &&
          !(event.target instanceof Element && event.target.closest(INPUT_SLOT))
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
      <div className="flex min-w-0 flex-1 flex-col">
        <QueryOptionName name={node.label} />
        <QueryOptionNote note={node.description} />
      </div>
      <QueryOptionInput
        className="shrink-0"
        input={model.input}
        name={node.label}
      />
      <QueryOptionCounts text={model.counts} />
      <QueryOptionEllipsis
        ellipsis={model.ellipsis}
        name={node.label}
        verb={verb}
      />
    </div>
  );
}
