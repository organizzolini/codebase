import { useMemo } from "react";

import { READER_HINT_KEY } from "../../../components/reader/reader-hint/reader-hint.constants";

import type { UseReaderHintResult } from "./use-reader-hint.types";

// 🧩 Hook

/**
 * Reads and marks the reader's dismissed hint.
 */
export function useReaderHint(): UseReaderHintResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Remembers in this browser that the hint was dismissed. */
    const markHintSeen = (): void => {
      try {
        globalThis.localStorage.setItem(READER_HINT_KEY, "true");
      } catch {
        // Storage is unavailable or full: the hint returns on the next visit.
      }
    };
    /** Whether this browser dismissed the hint; false without storage. */
    const isHintSeen = (): boolean => {
      try {
        return globalThis.localStorage.getItem(READER_HINT_KEY) === "true";
      } catch {
        return false;
      }
    };

    return { isHintSeen, markHintSeen };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
