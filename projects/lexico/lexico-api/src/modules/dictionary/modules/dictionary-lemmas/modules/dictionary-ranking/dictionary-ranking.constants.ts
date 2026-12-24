/* cspell:words ltrim āēīōūȳăĕĭŏŭäëïöüÿ aeiouyaeiouaeiouy */

import type { DictionarySort } from "../../../dictionary-requests/dictionary-requests.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A lemma without case, macrons, ligatures or leading hyphen. */
export const ALPHABETICAL_EXPRESSION =
  "ltrim(replace(replace(translate(lower(lexemes.lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-')";

/** The order when a query chooses none; without scores it orders nothing. */
export const DEFAULT_SORTS: readonly DictionarySort[] = [
  { field: "relevance", order: "descending" },
];

/** The column of the matched lemmas each sort orders by. */
export const SORT_COLUMNS: ReadonlyMap<string, string> = new Map([
  ["alphabetical", "sort_lemma"],
  ["frequency", "frequency"],
  ["relevance", "score"],
]);
