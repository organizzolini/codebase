import { useMemo } from "react";

import {
  ATTRIBUTE_FIELDS,
  JOIN_SEPARATOR,
  JOINED_FIELD,
} from "./use-library-author-card.constants";

import type {
  LibraryMatchRow,
  LibraryTextRow,
} from "../../../../../../library-page.types";
import type {
  LibraryJoinedLine,
  UseLibraryAuthorCardResult,
} from "./use-library-author-card.types";

// 🧩 Hook

/**
 * Writes the lines, counts and years of an author card.
 */
export function useLibraryAuthorCard(): UseLibraryAuthorCardResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** A card's works as one bullet-separated line, each title once. */
    const previewOf = (
      works: readonly LibraryTextRow[],
      workCount: number,
    ): string => {
      const titles = [...new Set(works.map(({ text }) => text.title))];
      const remaining = workCount - works.length;
      return `${titles.join(" • ")}${remaining > 0 ? ` • +${String(remaining)} more` : ""}`;
    };
    /** A Text's line and word counts as one string. */
    const countsOf = (text: LibraryTextRow["text"]): string => {
      return [
        text.lineCount === null ? "" : `${String(text.lineCount)} lines`,
        text.wordCount === null ? "" : `${String(text.wordCount)} words`,
      ]
        .filter((part) => part !== "")
        .join(" · ");
    };
    /**
     * Joins the non-empty values of several fields into one line, moving each field's match ranges to where its value now sits in that line.
     */
    const joinFields = (
      parts: readonly { field: string; value: null | string | undefined }[],
      matches: readonly LibraryMatchRow[],
    ): LibraryJoinedLine => {
      const joined: LibraryMatchRow[] = [];
      const values: string[] = [];
      let offset = 0;

      for (const { field, value } of parts) {
        if (value === null || value === undefined || value === "") {
          continue;
        }
        for (const match of matches) {
          if (match.field === field) {
            joined.push({
              end: match.end + offset,
              field: JOINED_FIELD,
              start: match.start + offset,
            });
          }
        }
        values.push(value);
        offset += value.length + JOIN_SEPARATOR.length;
      }

      return { matches: joined, value: values.join(JOIN_SEPARATOR) };
    };
    /** The inscription attributes a search matched, as one line. */
    const attributeLine = (row: LibraryTextRow): LibraryJoinedLine => {
      return joinFields(
        ATTRIBUTE_FIELDS.filter((field) =>
          row.matches.some((match) => match.field === field),
        ).map((field) => ({ field, value: row.text[field] })),
        row.matches,
      );
    };

    return { attributeLine, countsOf, previewOf };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
