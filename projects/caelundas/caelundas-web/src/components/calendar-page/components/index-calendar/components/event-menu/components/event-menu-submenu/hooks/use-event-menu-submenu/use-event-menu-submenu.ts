import { createElement, useCallback } from "react";

import { ContextMenuCheckboxItem } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../../query-menu-tree/hooks/use-node-menu/use-node-menu";
import { DIRECTION_MARKS } from "../../event-menu-submenu.constants";
import { useEventTagChanges } from "../use-event-tag-changes/use-event-tag-changes";

import type { EventQueryItem } from "../../../../event-menu.types";
import type { UseEventMenuSubmenuResult } from "./use-event-menu-submenu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Gives the event submenu's fields and values, tag change diffing, and timing item renderer.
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
      const fields: CascaderNode[] = [];

      for (const [index, item] of items.entries()) {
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

        // A value goes under the field row above it.
        const siblings = item.depth ? fields.at(-1)?.children : undefined;
        (siblings ?? fields).push(node);
      }

      return fields;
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
