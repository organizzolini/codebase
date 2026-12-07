import { useMemo } from "react";

import {
  historyEntrySchema,
  LOOKUP_HISTORY_KEY,
  storedListSchema,
} from "../../../../use-lookup-history.constants";

import type { HistoryEntry } from "../../../../use-lookup-history.types";
import type { UseHistoryStorageResult } from "./use-history-storage.types";

// 🧩 Hook

/**
 * Reads and writes the lookup history in browser storage.
 */
export function useHistoryStorage(): UseHistoryStorageResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The stored history, or none when storage is missing or invalid. */
    const readLookupHistory = (): HistoryEntry[] => {
      try {
        const raw = globalThis.localStorage.getItem(LOOKUP_HISTORY_KEY);

        if (raw === null) {
          return [];
        }

        const stored = storedListSchema.safeParse(JSON.parse(raw));

        return stored.success
          ? stored.data.flatMap((item) => {
              const parsed = historyEntrySchema.safeParse(item);

              return parsed.success ? [parsed.data] : [];
            })
          : [];
      } catch {
        return [];
      }
    };
    /**
     * Remembers the history in this browser, if storage allows.
     */
    const writeLookupHistory = (entries: readonly HistoryEntry[]): void => {
      try {
        globalThis.localStorage.setItem(
          LOOKUP_HISTORY_KEY,
          JSON.stringify(entries),
        );
      } catch {
        // Storage is unavailable or full: the history lasts while the reader is open.
      }
    };

    return { readLookupHistory, writeLookupHistory };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
