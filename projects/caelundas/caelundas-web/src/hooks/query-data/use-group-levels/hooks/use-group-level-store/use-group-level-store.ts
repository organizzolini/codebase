import { useLayoutEffect, useRef as useReference, useState } from "react";

import { startKept } from "../../use-group-levels.utilities";

import type { GroupTree } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.types";
import type {
  GroupLevelsLatest,
  KeptStore,
} from "../../use-group-levels.types";
import type { UseGroupLevelStoreResult } from "./use-group-level-store.types";

// 🧩 Hook

/**
 * Keeps what the levels hold for the tree the load read, starting over for each new tree, and follows the latest render in a ref.
 */
export function useGroupLevelStore(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
  onOpenChange: ((open: string[]) => void) | undefined,
): UseGroupLevelStoreResult {
  // 🪝 Hooks
  const [kept, setKept] = useState<KeptStore>(() => startKept(tree, 0));

  // 🏗 Setup
  // A tree that is not the one kept starts over at once, in this render, as it is not drawn from the levels of another.
  const current = kept.tree === tree ? kept : startKept(tree, kept.serial + 1);
  const { store } = current;
  const key = String(current.serial);
  const openIds = [...open];
  const latest = useReference<GroupLevelsLatest>({
    key,
    onOpenChange,
    open: openIds,
    store,
    tree,
  });

  if (current !== kept) {
    setKept(current);
  }

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, so a press on rows just drawn reads the store they were drawn from.
  useLayoutEffect(() => {
    latest.current = { key, onOpenChange, open: openIds, store, tree };
  });

  // 🎁 Result
  return { key, latest, openKey: openIds.join("\n"), setKept, store };
}
