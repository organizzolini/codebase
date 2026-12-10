// 🏷️ Types

/** One coinage as the dictionary shows it. */
export interface DictionaryEntry {
  /** The written definition. */
  readonly definition: string;

  /** The coinage's word. */
  readonly form: string;

  /** The morphemes composing it, in word order. */
  readonly parts: readonly DictionaryPart[];
}

/** One morpheme of a coinage and what describes it. */
export interface DictionaryPart {
  /** The induced definition of the applied sense, if any. */
  readonly definition: null | string;

  /** The morpheme's spelling. */
  readonly form: string;

  /** Glosses of the words spelled as a root; none for an affix. */
  readonly glosses: readonly string[];

  /** Where the morpheme sits in a word. */
  readonly kind: string;
}

/** The rendered dictionary and how many entries it holds. */
export interface RenderedDictionary {
  /** How many coinages the dictionary lists. */
  readonly count: number;

  /** The dictionary's Markdown text. */
  readonly text: string;
}
