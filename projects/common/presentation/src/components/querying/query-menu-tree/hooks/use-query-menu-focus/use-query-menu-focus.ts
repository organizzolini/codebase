import { useEffect, useRef as useReference, useState } from "react";

import { useMenuKeys } from "../use-menu-keys/use-menu-keys";
import { useMenuValues } from "../use-menu-values/use-menu-values";

import type { QueryMenuRow } from "../../query-menu-tree.types";
import type { UseQueryMenuFocusResult } from "./use-query-menu-focus.types";

// 🧩 Hook

/**
 * Keeps a tree's one tab stop on a row it shows, focuses the row moved to and follows its keys.
 */
export function useQueryMenuFocus(
  rows: readonly QueryMenuRow[],
  /** Whether the rows are drawn in columns, which the arrows move between. */
  isColumns = false,
): UseQueryMenuFocusResult {
  // 🪝 Hooks
  const { hasBox } = useMenuValues();
  const { readColumnKey, readKey } = useMenuKeys();
  const [active, setActive] = useState<string>();
  const [focusRequest, setFocusRequest] = useState<{ key: string }>();
  const treeReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  // Columns are entered at the open branch, a tree at its top.
  const first = isColumns ? rows.find((row) => row.isExpanded) : undefined;
  const activeKey = rows.some((row) => row.key === active)
    ? active
    : (first ?? rows[0])?.key;

  // 💪 Handlers
  const moveTo = (key: string): void => {
    setActive(key);
    setFocusRequest({ key });
  };

  const enterColumns: UseQueryMenuFocusResult["enterColumns"] = (event) => {
    if (
      event.key === "ArrowDown" &&
      !event.nativeEvent.isComposing &&
      activeKey !== undefined
    ) {
      event.preventDefault();
      moveTo(activeKey);
    }
  };

  const followKey: UseQueryMenuFocusResult["followKey"] = (
    event,
    row,
    press,
  ) => {
    const action = isColumns
      ? readColumnKey(event.key, rows, { hasBox, row })
      : readKey(event.key, rows, { at: rows.indexOf(row), hasBox });

    if (action === undefined) {
      return;
    }

    event.preventDefault();

    switch (action.kind) {
      case "check":
      case "press": {
        press(row, action.kind === "check");
        break;
      }
      case "enter": {
        press(row, false);
        moveTo(action.key);
        break;
      }
      case "leave": {
        treeReference.current?.parentElement
          ?.querySelector<HTMLElement>('[role="combobox"]')
          ?.focus();
        break;
      }
      case "move": {
        moveTo(action.key);
        break;
      }
    }
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const found =
      treeReference.current?.querySelectorAll<HTMLElement>('[role="treeitem"]');

    // A loop rather than a callback keeps the call stacks shallow.
    for (const entry of found ?? []) {
      if (entry.dataset["key"] === focusRequest?.key) entry.focus();
    }
  }, [focusRequest, treeReference]);

  // 🎁 Result
  return {
    activeKey,
    enterColumns,
    followKey,
    moveTo,
    setActive,
    treeReference,
  };
}
