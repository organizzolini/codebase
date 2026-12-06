import { createElement } from "react";

import { ContextMenuCheckboxItem } from "@codebase/presentation";

import { toCountBadge } from "../../../../controls/node-menu/node-menu.utilities";

import { DIRECTION_MARKS } from "./query-menu-option-submenu.constants";

import type { EventQueryItem } from "../../event-query-menu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { MouseEvent, ReactElement } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/** A timing choice in the event menu. */
export function renderTimingItem(item: EventQueryItem): ReactElement {
  return createElement(
    ContextMenuCheckboxItem,
    {
      checked: item.checked,
      closeOnClick: true,
      disabled: item.disabled === true,
      key: item.id,
      onCheckedChange: item.onSelect,
    },
    item.icon,
    createElement("span", { className: "truncate" }, item.label),
    item.detail === undefined
      ? null
      : createElement(
          "span",
          { className: "text-muted-foreground ml-auto truncate pl-3 text-xs" },
          item.detail,
          item.direction === undefined ? "" : DIRECTION_MARKS[item.direction],
        ),
  );
}

/**
 * Keeps a click in the menu from reaching the event it opened on, which the menu is a React child of.
 */
export function stopMenuClick(event: MouseEvent): void {
  event.stopPropagation();
}

/** The event rows changed by a shared picker selection, each tag only once. */
export function toEventTagChanges(
  items: readonly EventQueryItem[],
  next: readonly string[],
): { checked: boolean; id: string }[] {
  const changes = new Map<string, { checked: boolean; id: string }>();

  for (const [index, item] of items.entries()) {
    const checked = next.includes(String(index));

    if (item.checked !== checked && item.disabled !== true) {
      changes.set(item.id, { checked, id: item.id });
    }
  }

  return [...changes.values()];
}

/** Builds the event's indented rows into the shared picker's tree. */
export function toEventTagTree(
  items: readonly EventQueryItem[],
): CascaderNode[] {
  const roots: CascaderNode[] = [];
  const parents: CascaderNode[] = [];

  for (const [index, item] of items.entries()) {
    const depth = item.depth ?? 0;
    const node: CascaderNode = {
      children: [],
      icon: item.icon,
      label: item.label,
      trailing:
        item.count === undefined
          ? undefined
          : toCountBadge(item.count.picked, item.count.total),
      value: String(index),
    };

    parents.length = Math.min(depth, parents.length);
    const parent = parents.at(-1);
    (parent?.children ?? roots).push(node);
    parents.push(node);
  }

  return roots;
}
