import { createElement, useCallback } from "react";

import { ContextMenuCheckboxItem } from "@codebase/presentation";

import { DIRECTION_MARKS } from "../../../components/events/event-menu/components/event-menu-submenu/event-menu-submenu.constants";
import { useNodeMenu } from "../../controls/use-node-menu/use-node-menu";

import { useEventTagChanges } from "./hooks/use-event-tag-changes/use-event-tag-changes";

import type { EventQueryItem } from "../../../components/events/event-menu/event-menu.types";
import type { UseEventMenuSubmenuResult } from "./use-event-menu-submenu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Gives the event submenu's tag tree, tag change diffing, and timing item renderer.
 */
export function useEventMenuSubmenu(): UseEventMenuSubmenuResult {
  // 🪝 Hooks
  const { toCountText } = useNodeMenu();
  const { toEventTagChanges } = useEventTagChanges();

  // 🏗 Setup

  // 💪 Handlers
  const renderTimingItem = useCallback(
    (item: EventQueryItem): ReactElement =>
      createElement(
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
              {
                className:
                  "text-muted-foreground ml-auto truncate pl-3 text-xs",
              },
              item.detail,
              item.direction === undefined
                ? ""
                : DIRECTION_MARKS[item.direction],
            ),
      ),
    [],
  );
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
