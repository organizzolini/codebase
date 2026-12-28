import type { LexemeResult } from "../../lexeme-card.types";

// 🏷️ Types

/** A lexeme card's words. */
export interface UseLexemeWordsResult {
  /** Choose heading. */
  chooseHeading: (
    result: LexemeResult,
    parts: ReadonlySet<string>,
  ) => Pick<LexemeResult, "inflection" | "principalParts">;
  /** Describe frequency. */
  describeFrequency: (frequency: number) => string;
  /** Describe part of speech. */
  describePartOfSpeech: (partOfSpeech: string) => string;
}
