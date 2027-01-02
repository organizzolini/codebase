import { useState } from "react";

import { QUERY_MENU_KEY_SEPARATOR } from "../../query-menu-tree.constants";
import { useMenuRows } from "../use-menu-rows/use-menu-rows";

import type { QueryMenuNode } from "../../query-menu-tree.types";
import type { UseQueryMenuColumnsResult } from "./use-query-menu-columns.types";

// 🧩 Hook

/**
 * Holds the one branch open in each column: at first the pick's, else one open by default, else the first there is.
 */
export function useQueryMenuColumns(
  items: readonly QueryMenuNode[],
  picked: readonly string[],
): UseQueryMenuColumnsResult {
  // 🪝 Hooks
  const { listDefaultOpen, listPickedBranches } = useMenuRows();
  // Settled on mount, so that ticking a row never changes the column it is in.
  const [shown, setShown] = useState(
    toDeepest(listPickedBranches(items, picked)) ??
      toDeepest(listDefaultOpen(items).map(({ key }) => key)),
  );

  // 🏗 Setup
  const open = listPath(shown ?? findFirstBranch(items));

  // 💪 Handlers
  const toggle: UseQueryMenuColumnsResult["toggle"] = (row) => {
    setShown(row.key);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { open, toggle };
}

// 🔏 Private Functions

/** The first branch with rows to show. */
function findFirstBranch(items: readonly QueryMenuNode[]): string | undefined {
  for (const { children = [], disabled, value } of items) {
    if (disabled !== true && children.length > 0) return value;
  }

  return undefined;
}

/** A branch's key and those of the branches above it. */
function listPath(key: string | undefined): string[] {
  const steps = key?.split(QUERY_MENU_KEY_SEPARATOR) ?? [];
  const path: string[] = [];

  for (const [at] of steps.entries()) {
    path.push(steps.slice(0, at + 1).join(QUERY_MENU_KEY_SEPARATOR));
  }

  return path;
}

/** The deepest of the branches leading from the first one down. */
function toDeepest(keys: readonly string[]): string | undefined {
  let [deepest] = keys;

  for (const key of keys) {
    if (key.startsWith(`${deepest ?? ""}${QUERY_MENU_KEY_SEPARATOR}`)) {
      deepest = key;
    }
  }

  return deepest;
}
