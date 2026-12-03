// 🏷️ Types

/** The affirmations of one grammatical combination that passed validation. */
export interface AddAffirmationsInput {
  /** The `grammatical_combinations` row the affirmations were written for. */
  readonly grammaticalCombinationId: string;
  /** The passing texts, in order; their positions run from 1. */
  readonly texts: readonly string[];
}

// 📤 Exports
