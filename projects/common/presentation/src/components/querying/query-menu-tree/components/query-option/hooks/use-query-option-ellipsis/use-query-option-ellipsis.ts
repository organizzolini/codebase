import { useState } from "react";

import type {
  QueryMenuEllipsis,
  QueryMenuRow,
} from "../../../../query-menu-tree.types";
import type { UseQueryOptionEllipsisResult } from "./use-query-option-ellipsis.types";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Holds whether a branch row's ellipsis menu is open, opening it from the keyboard.
 */
export function useQueryOptionEllipsis(
  row: QueryMenuRow,
  shared: QueryMenuEllipsis | undefined,
): UseQueryOptionEllipsisResult {
  // 🪝 Hooks
  const [isOpen, setOpen] = useState(false);

  // 🏗 Setup
  const { children, plain } = row.node;
  const ellipsis =
    row.isBranch &&
    row.isDisabled !== true &&
    plain !== true &&
    (children?.length ?? 0) > 0
      ? shared
      : undefined;

  // 💪 Handlers
  const openFromKey = (event: KeyboardEvent): boolean => {
    const isMenuKey =
      event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

    if (ellipsis === undefined || !isMenuKey) {
      return false;
    }

    // Keeps the browser's own context menu away.
    event.preventDefault();
    setOpen(true);

    return true;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { ellipsis, isOpen, openFromKey, setOpen };
}
