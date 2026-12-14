// 🏷️ Types

/** A group of lines that clash, with the keeper that stays. */
export interface ClashGroup {
  /** The line that stays as written; one of `memberIds`. */
  readonly keeperId: string;
  /** Every line in the group, keeper included, in line order. */
  readonly memberIds: readonly string[];
  /** Why the lines clash, for the record. */
  readonly reason: string;
}

/** A line reduced to what clash detection compares. */
export interface LineProfile {
  /** The words that are not stop words or grammar words. */
  readonly contentWords: ReadonlySet<string>;
  readonly id: string;
  /** The lowercase words without punctuation, joined by single spaces. */
  readonly normalizedText: string;
}
