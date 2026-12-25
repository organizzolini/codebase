import type { DictionarySort } from "../../../dictionary-requests/dictionary-requests.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The order when a query chooses none; without scores it orders nothing. */
export const DEFAULT_SORTS: readonly DictionarySort[] = [
  { field: "relevance", order: "descending" },
];

/** The dictionary map's keys each sort orders by; `count` has none. */
export const SORT_KEYS: ReadonlyMap<string, readonly string[]> = new Map([
  ["frequency", ["sort:uses"]],
  ["lemma", ["sort:alphabetical", "sort:lemma"]],
  ["relevance", ["sort:score"]],
]);
