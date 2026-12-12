import { createElement, useCallback } from "react";

import { ContextMenuCheckboxItem } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../../query-bar/components/page-strip/components/query-menu-tree/hooks/use-query-menu-tree/hooks/use-node-menu/use-node-menu";
import { DIRECTION_MARKS } from "../../components/query-menu-option-submenu/query-menu-option-submenu.constants";

import type { EventQueryItem } from "../../../../../../../event-menu/event-menu.types";
import type { UseQueryMenuOptionSubmenuResult } from "./use-query-menu-option-submenu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Gives the event submenu's tag tree, tag change diffing, and timing item renderer.
 */
export function useQueryMenuOptionSubmenu(): UseQueryMenuOptionSubmenuResult {
  // 🪝 Hooks
  const { toCountText } = useNodeMenu();

  // 🏗 Setup

  // 💪 Handlers
  const toEventTagTree = useCallback(
    (items: readonly EventQueryItem[]): CascaderNode[] => {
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
              : toCountText(item.count.picked, item.count.total),
          value: String(index),
        };

        parents.length = Math.min(depth, parents.length);
        const parent = parents.at(-1);
        (parent?.children ?? roots).push(node);
        parents.push(node);
      }

      return roots;
    },
    [toCountText],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    renderTimingItem,
    toEventTagChanges,
    toEventTagTree,
  };
}

// 🔏 Private Functions

/** A timing choice in the event menu. */
function renderTimingItem(item: EventQueryItem): ReactElement {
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

/** The event rows changed by a shared picker selection, each tag only once. */
function toEventTagChanges(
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
