import { useMemo } from "react";

import type {
  HistoryEntry,
  LookupEntry,
  TextEntry,
} from "../use-lookup-history/use-lookup-history.types";
import type { UseEntryKindResult } from "./use-entry-kind.types";

// 🧩 Hook

/**
 * Tells whether a history entry is a lookup or a text opening.
 */
export function useEntryKind(): UseEntryKindResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a history entry is the opening of a text, narrowing its type.
     */
    const isTextEntry = (entry: HistoryEntry): entry is TextEntry => {
      return entry.kind === "text";
    };
    /** Whether a history entry is a word lookup. */
    const isLookupEntry = (entry: HistoryEntry): entry is LookupEntry => {
      return entry.kind === "lookup";
    };

    return { isLookupEntry, isTextEntry };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
