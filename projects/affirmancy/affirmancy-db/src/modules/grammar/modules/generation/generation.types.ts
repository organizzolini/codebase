// 🏷️ Types

/** The affirmations of one grammar that passed validation. */
export interface AddAffirmationsInput {
  /** The `grammars` row the affirmations were written for. */
  readonly grammarId: string;
  /** The passing texts, in order; their ranks run from 1. */
  readonly texts: readonly string[];
}

// 📤 Exports
