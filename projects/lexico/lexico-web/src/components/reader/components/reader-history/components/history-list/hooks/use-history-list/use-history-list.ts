import { useMemo } from "react";

import { useEntryKind } from "../../../../../../hooks/use-entry-kind/use-entry-kind";

import type { HistoryEntry } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";
import type { UseHistoryListResult } from "./use-history-list.types";

// 🧩 Hook

/**
 * Titles, details and keys a history entry for the list.
 */
export function useHistoryList(): UseHistoryListResult {
  // 🪝 Hooks
  const { isLookupEntry, isTextEntry } = useEntryKind();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The bold line: the word, the search query, or the text title. */
    const entryTitle = (entry: HistoryEntry): string => {
      if (isLookupEntry(entry)) {
        return entry.word;
      }

      return isTextEntry(entry) ? entry.title : entry.query;
    };
    /**
     * Where an entry came from, shown beneath it.
     */
    const entryOrigin = (entry: HistoryEntry): string => {
      if (isLookupEntry(entry)) {
        return entry.title ?? entry.slug;
      }

      return isTextEntry(entry)
        ? `Opened text by ${entry.authorName}`
        : "Search";
    };
    /**
     * A key that is unique among history entries.
     */
    const entryKey = (entry: HistoryEntry): string => {
      if (isLookupEntry(entry)) {
        return `lookup-${entry.slug}-${entry.line}-${entry.token}`;
      }

      return isTextEntry(entry)
        ? `text-${entry.slug}-${String(entry.recordedAt)}`
        : `search-${entry.query.toLowerCase()}`;
    };
    /** The grey detail beside a title: a lookup's form. */
    const entryDetail = (entry: HistoryEntry): string => {
      return isLookupEntry(entry) ? entry.form : "";
    };

    return { entryDetail, entryKey, entryOrigin, entryTitle };
  }, [isLookupEntry, isTextEntry]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
