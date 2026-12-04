import { useMemo } from "react";

import { useEntryKind } from "../../../use-entry-kind/use-entry-kind";
import { LOOKUP_HISTORY_CAP } from "../../use-lookup-history.constants";

import { useHistoryStorage } from "./hooks/use-history-storage/use-history-storage";

import type {
  HistoryEntry,
  LookupDraft,
  SearchDraft,
  TextDraft,
} from "../../use-lookup-history.types";
import type { UseHistoryStoreResult } from "./use-history-store.types";

// 🧩 Hook

/**
 * Reads, records and writes the lookup history in storage.
 */
export function useHistoryStore(): UseHistoryStoreResult {
  // 🪝 Hooks
  const { readLookupHistory, writeLookupHistory } = useHistoryStorage();

  const { isTextEntry } = useEntryKind();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Keeps the newest entries up to the shared cap.
     */
    const capped = (entries: HistoryEntry[]): HistoryEntry[] => {
      return entries.slice(0, LOOKUP_HISTORY_CAP);
    };
    /** Puts a text opening first, unless it repeats the newest entry. */
    const recordText = (
      entries: readonly HistoryEntry[],
      draft: TextDraft,
      now: number,
    ): HistoryEntry[] => {
      const [newest] = entries;

      if (
        newest !== undefined &&
        isTextEntry(newest) &&
        newest.slug === draft.slug
      ) {
        return [...entries];
      }

      const entry: HistoryEntry = { ...draft, kind: "text", recordedAt: now };

      return capped([entry, ...entries]);
    };
    /**
     * Whether an entry is a search for the same query, ignoring case.
     */
    const isSameSearch = (entry: HistoryEntry, draft: SearchDraft): boolean => {
      return (
        entry.kind === "search" &&
        entry.query.toLowerCase() === draft.query.toLowerCase()
      );
    };
    /** Puts a search first, replacing an identical one; blank records nothing. */
    const recordSearch = (
      entries: readonly HistoryEntry[],
      draft: SearchDraft,
      now: number,
    ): HistoryEntry[] => {
      if (draft.query.trim() === "") {
        return [...entries];
      }

      const entry: HistoryEntry = { ...draft, kind: "search", recordedAt: now };

      return capped([
        entry,
        ...entries.filter((kept) => !isSameSearch(kept, draft)),
      ]);
    };
    /**
     * Whether an entry is a lookup of the same word in the same text.
     */
    const isSameWord = (entry: HistoryEntry, draft: LookupDraft): boolean => {
      return (
        entry.kind === "lookup" &&
        entry.slug === draft.slug &&
        entry.word.toLowerCase() === draft.word.toLowerCase()
      );
    };
    /** Puts a lookup first, replacing the same word's earlier one. */
    const recordLookup = (
      entries: readonly HistoryEntry[],
      draft: LookupDraft,
      now: number,
    ): HistoryEntry[] => {
      const entry: HistoryEntry = { ...draft, kind: "lookup", recordedAt: now };

      return capped([
        entry,
        ...entries.filter((kept) => !isSameWord(kept, draft)),
      ]);
    };

    return {
      readLookupHistory,
      recordLookup,
      recordSearch,
      recordText,
      writeLookupHistory,
    };
  }, [isTextEntry, readLookupHistory, writeLookupHistory]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
