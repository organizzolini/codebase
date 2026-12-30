import type { LexemeInflection } from "../../../../lexeme-card.types";

// 🏷️ Types

/** What a lexeme's heading is worded from. */
export interface LexemeHeadingSource {
  inflection?: LexemeInflection | null | undefined;
  lemma: string;
  partOfSpeech: string;
  principalParts: readonly string[];
}

/** What a lexeme's heading says. */
export interface LexemeHeadingWords {
  /** Its part of speech and inflection. */
  details: string;
  /** Its principal parts, or its lemma when it has none to show. */
  title: string;
}

/**
 * Words a lexeme's heading, and its inflection by its part of speech.
 */
export interface UseLexemeHeaderResult {
  /**
   * An adverb's type and degree.
   */
  describeAdverb: (
    inflection: LexemeInflection,
  ) => (null | string | undefined)[];
  /**
   * An adjective's declension and degree.
   */
  describeDeclined: (
    inflection: LexemeInflection,
  ) => (null | string | undefined)[];
  /** A lexeme's title, over its part of speech and inflection. */
  describeHeading: (
    lexeme: Readonly<LexemeHeadingSource>,
  ) => LexemeHeadingWords;
  /** What an inflection says about a lexeme, empty fields left out. */
  describeInflection: (
    partOfSpeech: string,
    inflection: LexemeInflection | null | undefined,
  ) => string[];
  /**
   * A noun's declension and gender.
   */
  describeNoun: (inflection: LexemeInflection) => (null | string | undefined)[];
  /**
   * The case a preposition takes.
   */
  describePreposition: (
    inflection: LexemeInflection,
  ) => (null | string | undefined)[];
  /** A verb's conjugation and the entry's notes. */
  describeVerb: (inflection: LexemeInflection) => (null | string | undefined)[];
  // TODO: Declare what the hook returns.
}
