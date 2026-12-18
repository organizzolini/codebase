import { Link } from "@tanstack/react-router";

import { QueryOptionControl } from "./components/query-option-control/query-option-control";
import { QueryOptionName } from "./components/query-option-name/query-option-name";
import { QueryOptionNote } from "./components/query-option-note/query-option-note";
import { QueryOptionSymbol } from "./components/query-option-symbol/query-option-symbol";
import {
  ACTIVE_LINK_PROPERTIES,
  INACTIVE_LINK_PROPERTIES,
  INPUT_SLOT,
  ROW_CLASS_NAME,
} from "./query-option.constants";

import type { QueryMenuRow } from "../../../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuRowModel } from "../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/**
 * Row model and press handlers for a linked menu row.
 */
export interface QueryOptionLinkProperties {
  className?: string;
  isHighlighted: boolean;
  model: QueryMenuRowModel;
  onHighlight?: (() => void) | undefined;
  onPress: () => void;
  row: QueryMenuRow;
}

// 🧩 Component

/**
 * Renders one menu row as a router link replacing filter, group and sort.
 */
export function QueryOptionLink(
  properties: Readonly<QueryOptionLinkProperties>,
): ReactNode {
  const {
    className = "contents",
    isHighlighted,
    model,
    onHighlight,
    onPress,
    row,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { node } = row;
  const { search } = model;
  const isDisabled = node.disabled === true;

  // 💪 Handlers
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

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-link"
    >
      <Link
        activeOptions={{ exact: true }}
        className={ROW_CLASS_NAME}
        data-disabled={isDisabled}
        data-highlighted={isHighlighted}
        data-value={node.value}
        disabled={isDisabled}
        from="/"
        inactiveProps={
          model.isPicked ? ACTIVE_LINK_PROPERTIES : INACTIVE_LINK_PROPERTIES
        }
        onClick={handleClick}
        onMouseDown={(event: MouseEvent) => {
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
        search={(previous) => ({
          ...previous,
          filter: search?.filter,
          group: search?.group,
          page: undefined,
          sort: search?.sort,
        })}
        style={{ paddingInlineStart: `${row.depth * 1.25 + 0.5}rem` }}
        to="."
      >
        <QueryOptionControl
          control={model.control}
          name={node.label}
        />
        <QueryOptionSymbol symbol={node.icon} />
        <div className="flex min-w-0 flex-1 flex-col">
          <QueryOptionName name={node.label} />
          <QueryOptionNote note={node.description} />
        </div>
      </Link>
    </div>
  );
}
