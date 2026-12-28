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
): UseQueryMenuFocusResult {
  // 🪝 Hooks
  const { hasBox } = useMenuValues();
  const { readKey } = useMenuKeys();
  const [active, setActive] = useState<string>();
  const [focusRequest, setFocusRequest] = useState<{ key: string }>();
  const treeReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const activeKey = rows.some((row) => row.key === active)
    ? active
    : rows[0]?.key;

  // 💪 Handlers
  const moveTo = (key: string): void => {
    setActive(key);
    setFocusRequest({ key });
  };

  const followKey: UseQueryMenuFocusResult["followKey"] = (
    event,
    row,
    press,
  ) => {
    const action = readKey(event.key, rows, {
      at: rows.indexOf(row),
      hasBox,
    });

    if (action === undefined) {
      return;
    }

    event.preventDefault();

    if (action.kind === "move") {
      moveTo(action.key);
    } else {
      press(row, action.kind === "check");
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
  return { activeKey, followKey, moveTo, setActive, treeReference };
}
