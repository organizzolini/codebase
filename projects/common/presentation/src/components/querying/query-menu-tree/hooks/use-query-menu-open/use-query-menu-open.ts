import { useRef as useReference, useState } from "react";

import { useMenuRows } from "../use-menu-rows/use-menu-rows";

import type { QueryMenuNode, QueryMenuRow } from "../../query-menu-tree.types";
import type { UseQueryMenuOpenResult } from "./use-query-menu-open.types";

// 🧩 Hook

/**
 * Holds a menu's open branches: those open by default, as the reader left them.
 */
export function useQueryMenuOpen(
  items: readonly QueryMenuNode[],
  /** Picks whose branches start open. */
  revealed: readonly string[] = [],
): UseQueryMenuOpenResult {
  // 🪝 Hooks
  const { listDefaultOpen, listPickedBranches } = useMenuRows();
  // Each branch the reader opened or closed, and which.
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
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
    setToggled(new Map(toggled).set(row.key, !row.isExpanded));
  };

  // ♻️ Lifecycle
  // 🎁 Result
  return { open, toggle };
}
