import type { MatchedForm } from "../../../components/lexeme/lexeme-matched-forms/lexeme-matched-forms.types";

// 🏷️ Types

/**
 * Folds matched readings beyond a maximum away.
 */
export interface UseMatchedFormsResult {
  /** Folds readings beyond a maximum away, returning those shown and hidden. */
  collapseMatches: (
    matches: readonly MatchedForm[],
    maximum?: number,
  ) => { hidden: string[]; shown: MatchedForm[] };
  // TODO: Declare what the hook returns.
}
