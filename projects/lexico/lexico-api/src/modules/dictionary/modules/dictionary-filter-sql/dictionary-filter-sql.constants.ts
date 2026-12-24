import {
  SCORE_LEMMA_EXACT,
  SCORE_PREFIX,
  SCORE_SUBSTRING,
  SCORE_TRANSLATION_EXACT,
  SCORE_TRANSLATION_FULLTEXT,
  SCORE_TRANSLATION_PREFIX,
  SCORE_WORD_EXACT,
} from "../search/modules/search-matching/search-matching.constants";

import { inflectionValue } from "./dictionary-filter-sql.utilities";

import type {
  DictionaryExpression,
  TextSource,
} from "./dictionary-filter-sql.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Discrete attributes' values, shared so heading counts match filters. */
export const DICTIONARY_EXPRESSIONS: ReadonlyMap<string, DictionaryExpression> =
  new Map([
    ["adverb-type", inflectionValue("adverb_type", "adverb")],
    ["conjugation", inflectionValue("conjugation", "verb")],
    ["declension", inflectionValue("declension", "noun", "adjective")],
    ["degree", inflectionValue("degree", "adjective", "adverb")],
    ["first-letter", { value: "coalesce(lexemes.first_letter, '')" }],
    [
      "frequency",
      {
        join: "ranks",
        value:
          "case when lexemes.frequency = 0 then '' when ranks.frequency_rank <= 100 then 'top-100' when ranks.frequency_rank <= 1000 then '101-to-1000' when ranks.frequency_rank <= 5000 then '1001-to-5000' when ranks.frequency_rank <= 10000 then '5001-to-10000' else 'rarer' end",
      },
    ],
    ["gender", inflectionValue("gender", "noun")],
    ["part-of-speech", { value: "lexemes.part_of_speech" }],
    ["preposition-case", inflectionValue('"case"', "preposition")],
  ]);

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

/** The score columns of a lemma no scored condition matched. */
export const NO_SCORES =
  "cast(null as double precision) as score, cast(null as double precision) as latin_score";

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
