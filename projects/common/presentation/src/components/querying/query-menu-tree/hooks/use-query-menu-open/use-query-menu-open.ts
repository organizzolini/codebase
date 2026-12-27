import { useEffect, useRef as useReference, useState } from "react";

import type { QueryMenuNode, QueryMenuRow } from "../../query-menu-tree.types";
import type { UseQueryMenuOpenResult } from "./use-query-menu-open.types";
import { useMenuRows } from "../use-menu-rows/use-menu-rows";

// 🧩 Hook

/**
 * Holds a menu's open branches: those open by default, as the reader left them.
 */
export function useQueryMenuOpen(
  items: readonly QueryMenuNode[],
  onExpand: ((value: string) => void) | undefined,
  /** Picks whose branches start open. */
  revealed: readonly string[] = [],
): UseQueryMenuOpenResult {
  // 🪝 Hooks
  const { listDefaultOpen, listPickedBranches } = useMenuRows();
  // Each branch the reader opened or closed, and which.
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  const loaded = useReference(new Set<string>());
  // As the menu mounts: a later pick is made where the reader already is.
  // Walked once. A `useState` initializer would add a frame to the call stack.
  const leading = useReference<null | string[]>(null);
  leading.current ??= listPickedBranches(items, revealed);

  // 🏗 Setup
  const defaults = listDefaultOpen(items);
  const open = [
    ...new Set([
      ...defaults.map((branch) => branch.key),
      ...leading.current,
      ...toggled.keys(),
    ]),
  ].filter((key) => toggled.get(key) !== false);

  // 💪 Handlers
  const toggle = (row: QueryMenuRow): void => {
    if (!row.isExpanded && row.node.lazy === true) {
      onExpand?.(row.node.value);
    }

    setToggled(new Map(toggled).set(row.key, !row.isExpanded));
  };

  // ♻️ Lifecycle
  // Once a value, however late it arrives and though strict mode runs twice.
  useEffect(() => {
    for (const { node } of defaults) {
      if (node.lazy === true && !loaded.current.has(node.value)) {
        loaded.current.add(node.value);
        onExpand?.(node.value);
      }
    }
  }, [defaults, loaded, onExpand]);

  // 🎁 Result
  return { open, toggle };
}
