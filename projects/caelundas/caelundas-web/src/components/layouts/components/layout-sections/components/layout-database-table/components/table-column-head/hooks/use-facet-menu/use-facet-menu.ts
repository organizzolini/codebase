import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { createElement } from "react";

import { REVERSE_LABELS } from "./use-facet-menu.constants";

import type { SortOrder } from "../../../../../../../../../../graphql/generated/operations";
import type { ReverseItem, UseFacetMenuResult } from "./use-facet-menu.types";

// 🧩 Hook

/**
 * Gives a facet's menu what it needs to move a list item one place and to name its Reverse item.
 */
export function useFacetMenu(): UseFacetMenuResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { moveListItem, toReverseItem };
}

// 🔏 Private Functions

/**
 * The list with the item at an index moved one place left or right; unchanged when the move would leave it.
 */
function moveListItem<Item>(
  list: readonly Item[],
  index: number,
  step: -1 | 1,
): Item[] {
  const target = index + step;
  const item = list[index];

  if (item === undefined || target < 0 || target >= list.length) {
    return [...list];
  }

  const rest = list.filter((_, position) => position !== index);

  return [...rest.slice(0, target), item, ...rest.slice(target)];
}

/**
 * The icon and name of the Reverse item, which names the direction it turns to when there is one.
 */
function toReverseItem(key: "none" | SortOrder = "none"): ReverseItem {
  const icons = {
    ASCENDING: ArrowUp,
    DESCENDING: ArrowDown,
    none: ArrowUpDown,
  };

  return {
    icon: createElement(icons[key], { "aria-hidden": "true" }),
    label: REVERSE_LABELS[key],
  };
}
