import {
  SCORE_LEMMA_EXACT,
  SCORE_PREFIX,
  SCORE_SUBSTRING,
  SCORE_TRANSLATION_EXACT,
  SCORE_TRANSLATION_FULLTEXT,
  SCORE_TRANSLATION_PREFIX,
  SCORE_WORD_EXACT,
} from "../../../search-matching/search-matching.constants";

import type { TextSource } from "./dictionary-text.types";

// 🔐 Private Constants

// 🔑 Public Constants

/* cspell:words FULLTEXT */

/** Scores of text that is, starts with, or holds a value. */
export const LITERAL_SCORES: Readonly<
  Record<TextSource, readonly [number, number, number]>
> = {
  forms: [SCORE_WORD_EXACT, SCORE_PREFIX, SCORE_SUBSTRING],
  lemma: [SCORE_LEMMA_EXACT, SCORE_PREFIX, SCORE_SUBSTRING],
  translation: [
    SCORE_TRANSLATION_EXACT,
    SCORE_TRANSLATION_PREFIX,
    SCORE_TRANSLATION_FULLTEXT,
  ],
};

/** The longest text `levenshtein` compares, less the edits allowed. */
export const SIMILAR_MAXIMUM_LENGTH = 253;

/** Every ordinary text search ends in under one second. */
export const TEXT_STATEMENT_TIMEOUT = "5s";

/** Where each text attribute looks. */
export const TEXT_SOURCES: ReadonlyMap<string, readonly TextSource[]> = new Map<
  string,
  readonly TextSource[]
>([
  ["forms", ["forms"]],
  ["lemma", ["lemma"]],
  ["text", ["lemma", "forms", "translation"]],
  ["translation", ["translation"]],
]);
