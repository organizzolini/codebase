import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
} from "react";

import { useHistoryStore } from "./hooks/use-history-store/use-history-store";

import type {
  HistoryEntry,
  LookupDraft,
  TextDraft,
  UseLookupHistoryResult,
} from "./use-lookup-history.types";

// 🧩 Hook

/**
 * The history this browser keeps, newest first, with functions to record a
 * word lookup, a search, or a text opening and to clear the history.
 */
export function useLookupHistory(): UseLookupHistoryResult {
  // 🪝 Hooks
  const {
    readLookupHistory,
    recordLookup,
    recordSearch,
    recordText,
    writeLookupHistory,
  } = useHistoryStore();

  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const latest = useReference<HistoryEntry[]>([]);

  // 🏗 Setup

  // 💪 Handlers
  const replace = useCallback(
    (next: HistoryEntry[]): void => {
      latest.current = next;
      setEntries(next);
      writeLookupHistory(next);
    },
    [writeLookupHistory],
  );

  const record = useCallback(
    (draft: LookupDraft): void => {
      replace(recordLookup(latest.current, draft, Date.now()));
    },
    [recordLookup, replace],
  );

  const recordSearchQuery = useCallback(
    (query: string): void => {
      replace(recordSearch(latest.current, { query }, Date.now()));
    },
    [recordSearch, replace],
  );

  const recordTextOpening = useCallback(
    (draft: TextDraft): void => {
      replace(recordText(latest.current, draft, Date.now()));
    },
    [recordText, replace],
  );

  const clear = useCallback((): void => {
    replace([]);
  }, [replace]);

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = readLookupHistory();
    setEntries(latest.current);
  }, [readLookupHistory]);

  // 🎁 Result
  return {
    clear,
    entries,
    record,
    recordSearch: recordSearchQuery,
    recordText: recordTextOpening,
  };
}
