import type { LexemePart, LexemeResult } from "../../../../lexeme-card.types";

// 🏷️ Types

/**
 * What useLexemeSections returns.
 */
export interface UseLexemeSectionsResult {
  /** The selected sections a lexeme has something to show in. */
  listSections: (
    result: LexemeResult,
    parts: ReadonlySet<string>,
  ) => LexemePart[];
}
