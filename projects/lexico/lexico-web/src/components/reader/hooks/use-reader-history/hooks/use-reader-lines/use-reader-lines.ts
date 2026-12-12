import { useMemo } from "react";

import type { TextDraft } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";
import type { ReaderText } from "../../../../reader.types";
import type { UseReaderLinesResult } from "./use-reader-lines.types";

// 🧩 Hook

/**
 * Names a text and drafts its history entry.
 */
export function useReaderLines(): UseReaderLinesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Names a text for a history entry: parent work, then title. */
    const describeOrigin = (text: Readonly<ReaderText>): string => {
      return text.parentText === null
        ? text.title
        : `${text.parentText.title}, ${text.title}`;
    };
    /** What the history keeps of a text the reader opened. */
    const textDraft = (text: Readonly<ReaderText>): TextDraft => {
      return {
        authorName: text.author.name,
        slug: text.slug,
        title: describeOrigin(text),
      };
    };

    return { describeOrigin, textDraft };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
