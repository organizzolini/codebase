import type { LexemeInflection } from "../../../components/lexeme/lexeme-header/lexeme-header.types";

// 🏷️ Types

/**
 * Describes a lexeme's inflection by its part of speech.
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
