import { useEffect, useId, useState } from "react";

import { isUnloaded, readKey } from "../../query-menu-tree.utilities";

import {
  isRowKey,
  pressHeld,
  toEndMove,
  toRowId,
} from "./use-query-menu-highlight.utilities";

import type { QueryMenuRow } from "../../query-menu-tree.types";
import type {
  UseQueryMenuHighlightOptions,
  UseQueryMenuHighlightResult,
} from "./use-query-menu-highlight.types";

// 🧩 Hook

/**
 * Moves a highlight over a tree's rows from its search box, which keeps the focus.
 */
export function useQueryMenuHighlight(
  rows: readonly QueryMenuRow[],
  options: Readonly<UseQueryMenuHighlightOptions>,
): UseQueryMenuHighlightResult {
  const { isCapped, leads, onMove, onPress } = options;

  // 🪝 Hooks
  const idPrefix = useId();
  const [moved, setMoved] = useState<string>();

  // 🏗 Setup
  // The search box passes over what cannot be picked or opened.
  const reachable = rows.filter((row) => row.isDisabled !== true);
  const held =
    reachable.find((row) => row.key === moved) ??
    (leads ? reachable[0] : undefined);
  const highlighted = held?.key;
  const activeId =
    highlighted === undefined ? undefined : toRowId(idPrefix, highlighted);

  // 💪 Handlers
  const clear = (): void => {
    setMoved(undefined);
  };
  // A row taking the focus takes over from the search box.
  const onRowFocus = (key: string): void => {
    clear();
    onMove(key);
  };
  const onKeyDown: UseQueryMenuHighlightResult["onKeyDown"] = (event) => {
    const { altKey, ctrlKey, key, metaKey, nativeEvent } = event;
    const isModifiedArrow =
      key.startsWith("Arrow") && (altKey || ctrlKey || metaKey);

    // An IME's keys are its own, and a modified arrow is not the tree's.
    if (nativeEvent.isComposing || isModifiedArrow) {
      return;
    }

    const index = held === undefined ? -1 : reachable.indexOf(held);
    let action = index === -1 ? toEndMove(key, reachable) : undefined;

    if (index !== -1 && isRowKey(key, event.currentTarget)) {
      action = readKey(key, reachable, index);
    }

    if (action === undefined) {
      return;
    }

    event.preventDefault();

    if (action.kind === "move") {
      setMoved(action.key);
      onMove(action.key);
    } else if (held !== undefined) {
      const element = document.querySelector(
        `[id="${toRowId(idPrefix, held.key)}"]`,
      );
      const isHeld =
        key === "Enter" && element !== null && pressHeld(element, held, event);

      if (!isHeld) {
        // Enter picks by a box that can be ticked; else it opens the branch.
        onPress(
          held,
          key === "Enter" && !isCapped(held) && !isUnloaded(held.node),
        );
      }
    }
  };

  // ♻️ Lifecycle
  // A branch's line, not the group of rows beneath it.
  useEffect(() => {
    // No id holds a quote: each key is encoded.
    const line = document.querySelector(
      `[id="${activeId ?? ""}"]`,
    )?.firstElementChild;

    if (typeof line?.scrollIntoView === "function") {
      line.scrollIntoView({ block: "nearest" });
    }
  }, [activeId]);

  // 🎁 Result
  return { activeId, clear, highlighted, idPrefix, onKeyDown, onRowFocus };
}
