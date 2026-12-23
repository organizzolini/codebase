import { useEffect, useRef as useReference, useState } from "react";

import { listDefaultOpen, toggleValue } from "../../query-menu-tree.utilities";

import type { QueryMenuNode, QueryMenuRow } from "../../query-menu-tree.types";
import type { UseQueryMenuOpenResult } from "./use-query-menu-open.types";

// 🧩 Hook

/**
 * Holds a menu's open branches, starting with those open by default.
 */
export function useQueryMenuOpen(
  items: readonly QueryMenuNode[],
  onExpand: ((value: string) => void) | undefined,
): UseQueryMenuOpenResult {
  // 🪝 Hooks
  const [defaults] = useState(() => listDefaultOpen(items));
  const [open, setOpen] = useState<readonly string[]>(() =>
    defaults.map((branch) => branch.key),
  );
  const hasLoadedDefaults = useReference(false);

  // 🏗 Setup

  // 💪 Handlers
  const toggle = (row: QueryMenuRow): void => {
    if (!row.isExpanded && row.node.lazy === true) {
      onExpand?.(row.node.value);
    }

    setOpen(toggleValue(open, row.key));
  };

  // ♻️ Lifecycle
  // Once, though strict mode runs effects twice.
  useEffect(() => {
    if (hasLoadedDefaults.current) {
      return;
    }

    hasLoadedDefaults.current = true;

    const lazy = defaults.filter((branch) => branch.node.lazy === true);

    for (const value of new Set(lazy.map((branch) => branch.node.value))) {
      onExpand?.(value);
    }
  }, [defaults, hasLoadedDefaults, onExpand]);

  // 🎁 Result
  return { open, toggle };
}
