import {
  useLayoutEffect,
  useMemo,
  useRef as useReference,
  useState,
} from "react";

import { emptyStore } from "../../use-group-levels.utilities";

import type {
  GroupLevelsLatest,
  GroupLevelsQuery,
  GroupLevelsStore,
} from "../../use-group-levels.types";
import type { UseGroupLevelStoreResult } from "./use-group-level-store.types";

// 🧩 Hook

/**
 * Keeps what the levels hold for the current query, empty after the query changes, and follows the latest render in a ref.
 */
export function useGroupLevelStore(
  query: GroupLevelsQuery,
  open: ReadonlySet<string>,
  onOpenChange: ((open: string[]) => void) | undefined,
): UseGroupLevelStoreResult {
  // 🪝 Hooks
  const [kept, setKept] = useState<GroupLevelsStore>(() => emptyStore(""));

  // 🏗 Setup
  const key = JSON.stringify(query);
  const openIds = [...open];
  const store = useMemo(
    () => (kept.key === key ? kept : emptyStore(key)),
    [kept, key],
  );
  const latest = useReference<GroupLevelsLatest>({
    key,
    onOpenChange,
    open: openIds,
    query,
    store,
  });

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, so a press on rows just drawn reads the store they were drawn from.
  useLayoutEffect(() => {
    latest.current = { key, onOpenChange, open: openIds, query, store };
  });

  // 🎁 Result
  return { key, latest, openKey: openIds.join("\n"), setKept, store };
}
