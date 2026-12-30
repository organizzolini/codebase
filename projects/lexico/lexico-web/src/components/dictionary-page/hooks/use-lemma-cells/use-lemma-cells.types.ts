import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";

// 🏷️ Types

/** What the table shows of each lemma. */
export interface UseLemmaCellsOptions {
  /** The selected parts, only some of which have a header. */
  columns: readonly string[];
  /** The table's headers, the lemma's first. */
  headers: readonly { slug: string }[];
}

/** The texts of a lemma's row, beside its heading. */
export interface UseLemmaCellsResult {
  hasTranslationsCell: boolean;
  /** The cells after the row header, one for each header. */
  toCells: (
    result: LexemeResult,
    isOpen: boolean,
  ) => { slug: string; text: string | undefined }[];
  /** The line under the heading, where translations have no cell. */
  toLine: (result: LexemeResult, isOpen: boolean) => string | undefined;
}
