import { createElement, useCallback } from "react";

import { ContextMenuCheckboxItem } from "@codebase/presentation";

import { DIRECTION_MARKS } from "../../event-menu-submenu.constants";
import { useEventAttributeChanges } from "../use-event-attribute-changes/use-event-attribute-changes";

import type { EventQueryItem } from "../../../../event-menu.types";
import type { UseEventMenuSubmenuResult } from "./use-event-menu-submenu.types";
import type { QueryMenuNode } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Gives the event submenu's fields and values, attribute change diffing, and timing item renderer.
 */
export function useEventMenuSubmenu(): UseEventMenuSubmenuResult {
  // 🪝 Hooks
  const { toEventAttributeChanges } = useEventAttributeChanges();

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
  const toEventAttributeTree = useCallback(
    (items: readonly EventQueryItem[]): QueryMenuNode[] => {
      const fields: QueryMenuNode[] = [];
      let values: QueryMenuNode[] = [];

      // A field's row comes first, then the values it holds.
      for (const [index, item] of items.entries()) {
        if (item.depth) {
          values.push(toEventAttributeNode(item));
          continue;
        }

        values = [];
        fields.push(
          toEventAttributeNode(
            item,
            items[index + 1]?.depth ? values : undefined,
          ),
        );
      }

      return fields;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    renderTimingItem,
    toEventAttributeChanges,
    toEventAttributeTree,
  };
}

// 🔏 Private Functions

/**
 * One row as the shared menu draws it: a branch takes only its own box, so what lies beneath stays open to a pick.
 */
function toEventAttributeNode(
  item: Readonly<EventQueryItem>,
  children?: QueryMenuNode[],
): QueryMenuNode {
  const picked = item.count?.picked ?? 0;
  const node: QueryMenuNode = {
    icon: item.icon,
    keywords: item.keywords,
    label: item.label,
    // Picks beneath that the event does not carry count too.
    partial: picked > 0,
    trailing:
      picked === 0
        ? undefined
        : `${String(picked)}/${String(item.count?.total)}`,
    value: item.id,
  };

  return children === undefined
    ? { ...node, disabled: item.disabled }
    : {
        ...node,
        checkable: item.disabled !== true,
        children,
        defaultOpen: true,
      };
}
