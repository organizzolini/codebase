// 🏷️ Types

import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";

/** A recorded coinage and the candidate it records. */
export interface CoinageRow {
  /** The candidate the coinage records. */
  readonly candidateId: string;

  /** The written definition. */
  readonly definition: string;

  /** The coinage's word. */
  readonly form: string;
}

/** One word and the distinct senses recorded for it. */
export interface DictionaryHeadword {
  /** The word. */
  readonly form: string;

  /** Distinct definition and derivation pairs, in byte order. */
  readonly senses: readonly DictionarySense[];
}

/** One definition of a word and the parts it was composed from. */
export interface DictionarySense {
  /** The written definition. */
  readonly definition: string;

  /** The parts composing the word, in word order. */
  readonly parts: readonly PartRow[];
}

/** The rendered dictionary and what it holds. */
export interface RenderedDictionary {
  /** How many coinages are recorded. */
  readonly count: number;

  /** How many distinct words the dictionary lists. */
  readonly headwords: number;

  /** The dictionary's Markdown text. */
  readonly text: string;
}
