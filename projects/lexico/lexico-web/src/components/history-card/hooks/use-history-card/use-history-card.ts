import { useMemo } from "react";

import { useEntryKind } from "../../../reader/hooks/use-entry-kind/use-entry-kind";

import type { HistoryEntry } from "../../../reader/hooks/use-lookup-history/use-lookup-history.types";
import type { UseHistoryCardResult } from "./use-history-card.types";

// 🧩 Hook

/**
 * Summarizes and dates a history entry for its card.
 */
export function useHistoryCard(): UseHistoryCardResult {
  // 🪝 Hooks
  const { isLookupEntry } = useEntryKind();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The time an entry was recorded, as the reader's locale writes it.
     */
    const formatRecordedAt = (recordedAt: number): string => {
      return new Date(recordedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
    };
    /** A card's body sentence: lookup, search, or text opened. */
    const cardSummary = (entry: HistoryEntry): string => {
      if (isLookupEntry(entry)) {
        const source = `From ${entry.title ?? entry.slug}`;

        return entry.definition === null
          ? source
          : `${entry.definition}. ${source}`;
      }

      return entry.kind === "text"
        ? `Opened ${entry.title} by ${entry.authorName}`
        : `Searched for ${entry.query}`;
    };

    return { cardSummary, formatRecordedAt };
  }, [isLookupEntry]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
