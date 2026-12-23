import { useEffect, useRef as useReference, useState } from "react";

import type { QueryMenuRow } from "../../query-menu-tree.types";
import type { UseQueryMenuFocusResult } from "./use-query-menu-focus.types";

// 🧩 Hook

/**
 * Keeps a tree's one tab stop on a row it shows, and focuses the row moved to.
 */
export function useQueryMenuFocus(
  rows: readonly QueryMenuRow[],
): UseQueryMenuFocusResult {
  // 🪝 Hooks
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
  return { activeKey, moveTo, setActive, treeReference };
}
