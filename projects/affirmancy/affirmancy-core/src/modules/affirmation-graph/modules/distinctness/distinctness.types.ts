// 🏷️ Types

/** An affirmation reduced to what clash detection compares. */
export interface AffirmationProfile {
  /** The words that are not stop words or grammar words. */
  readonly contentWords: ReadonlySet<string>;
  readonly id: string;
  /** The lowercase words without punctuation, joined by single spaces. */
  readonly normalizedText: string;
}

/** A group of affirmations that clash, with the keeper that stays. */
export interface ClashGroup {
  /** The affirmation that stays as written; one of `memberIds`. */
  readonly keeperId: string;
  /** Every affirmation in the group, keeper included, in grammar order. */
  readonly memberIds: readonly string[];
  /** Why the affirmations clash, for the record. */
  readonly reason: string;
}
