import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { createElement } from "react";

import { REVERSE_LABELS } from "./chip-menu.constants";

import type { ReactNode } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/** The list with the item at an index moved one place left or right; unchanged when the move would leave it. */
export function moveListItem<Item>(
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

/** The icon and name of the Reverse item, which names the direction it turns to when there is one. */
export function toReverseItem(key: "asc" | "desc" | "none" = "none"): {
  icon: ReactNode;
  label: string;
} {
  const icons = { asc: ArrowUp, desc: ArrowDown, none: ArrowUpDown };

  return {
    icon: createElement(icons[key], { "aria-hidden": "true" }),
    label: REVERSE_LABELS[key],
  };
}
