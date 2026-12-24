import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";

import { toSearchQuery } from "../../../dictionary-page/dictionary-page.utilities";
import { useEntryKind } from "../use-entry-kind/use-entry-kind";
import { useLookupHistory } from "../use-lookup-history/use-lookup-history";

import { useReaderLines } from "./hooks/use-reader-lines/use-reader-lines";

import type {
  HistoryEntry,
  WordLookup,
} from "../use-lookup-history/use-lookup-history.types";
import type {
  UseReaderHistoryParameters,
  UseReaderHistoryResult,
} from "./use-reader-history.types";

// 🧩 Hook

/**
 * Keeps the reader's history: records the text and lookups, and opens or focuses an entry.
 */
export function useReaderHistory(
  parameters: Readonly<UseReaderHistoryParameters>,
): UseReaderHistoryResult {
  const { setFocus, text } = parameters;

  // 🪝 Hooks
  const { isLookupEntry, isTextEntry } = useEntryKind();
  const { describeOrigin, textDraft } = useReaderLines();
  const { clear, entries, record, recordText } = useLookupHistory();
  const navigate = useNavigate();

  // 🏗 Setup

  // 💪 Handlers
  const handleLookup = useCallback(
    (lookup: WordLookup): void => {
      record({ ...lookup, slug: text.slug, title: describeOrigin(text) });
    },
    [describeOrigin, record, text],
  );

  const handleFocusEntry = useCallback(
    (entry: HistoryEntry | null): void => {
      setFocus(
        entry !== null && isLookupEntry(entry) && entry.slug === text.slug
          ? { line: entry.line, token: entry.token, word: entry.word }
          : null,
      );
    },
    [isLookupEntry, setFocus, text.slug],
  );

  const handleOpenEntry = useCallback(
    (entry: HistoryEntry): void => {
      if (isTextEntry(entry)) {
        void navigate({ params: { slug: entry.slug }, to: "/texts/$slug" });
      } else if (!isLookupEntry(entry)) {
        void navigate({
          search: toSearchQuery(entry.query),
          to: "/dictionary",
        });
      } else if (entry.slug === text.slug) {
        document.querySelector(`#line-${entry.line}`)?.scrollIntoView();
      } else {
        void navigate({
          params: { slug: entry.slug },
          search: { line: entry.line },
          to: "/texts/$slug",
        });
      }
    },
    [isLookupEntry, isTextEntry, navigate, text.slug],
  );

  // ♻️ Lifecycle
  // After the hook's own load of the history, so the opening joins it.
  useEffect(() => {
    recordText(textDraft(text));
  }, [recordText, text, textDraft]);

  // 🎁 Result
  return { clear, entries, handleFocusEntry, handleLookup, handleOpenEntry };
}
