import { useEffect, useId, useState } from "react";

import type {
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type {
  BoxKey,
  SearchCaret,
  UseQueryMenuHighlightOptions,
  UseQueryMenuHighlightResult,
} from "./use-query-menu-highlight.types";
import { useMenuValues } from "../use-menu-values/use-menu-values";
import { useMenuKeys } from "../use-menu-keys/use-menu-keys";
import { useMenuRows } from "../use-menu-rows/use-menu-rows";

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
  const { isUnloaded } = useMenuValues();
  const { pressInputOrLink, readKey } = useMenuKeys();
  const { toRowId } = useMenuRows();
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
    const { key } = event;
    const index = held === undefined ? -1 : reachable.indexOf(held);
    let action = index === -1 ? toEndMove(key, reachable) : undefined;

    if (index !== -1 && isRowKey(key, event.currentTarget)) {
      action = readKey(key, reachable, index);
    }

    if (action === undefined || isBoxKey(event)) {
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
        key === "Enter" &&
        element !== null &&
        pressInputOrLink(element, held, event);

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

// 🔏 Private Functions

/** Whether a key is the box's alone: an IME's, or a modified arrow. */
function isBoxKey({
  altKey,
  ctrlKey,
  key,
  metaKey,
  nativeEvent,
}: Readonly<BoxKey>): boolean {
  const isModified = altKey || ctrlKey || metaKey;

  return nativeEvent.isComposing || (isModified && key.startsWith("Arrow"));
}

/**
 * Whether a search box's key is the highlighted row's, rather than the caret's.
 */
function isRowKey(
  key: string,
  { selectionStart, value }: Readonly<SearchCaret>,
): boolean {
  // Right and Left are the caret's while it has text to move through.
  return (
    ["ArrowDown", "ArrowUp", "Enter"].includes(key) ||
    (key === "ArrowRight" && selectionStart === value.length) ||
    (key === "ArrowLeft" && value === "")
  );
}

/** Where Down or Up comes in while no row is highlighted. */
function toEndMove(
  key: string,
  rows: readonly QueryMenuRow[],
): QueryMenuKeyAction | undefined {
  const end = { ArrowDown: rows[0], ArrowUp: rows.at(-1) }[key];

  return end && { key: end.key, kind: "move" };
}
