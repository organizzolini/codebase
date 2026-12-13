// 🏷️ Types

import type { discoverAffixesInputSchema } from "./discover-affixes.constants";
import type { z } from "zod";

/** What a discovery run may be told; omitted fields take their defaults. */
export type DiscoverAffixesInput = z.input<typeof discoverAffixesInputSchema>;

/** A run's input with its defaults filled in. */
export type DiscoverAffixesOptions = z.output<
  typeof discoverAffixesInputSchema
>;

/** What the language holds once a run is done. */
export interface DiscoverAffixesSummary {
  /** Affixes stored for the language. */
  readonly affixes: number;

  /** Affixes some etymology or dictionary entry declares. */
  readonly attested: number;

  /** Links whose stem is itself a word. */
  readonly linkedStems: number;

  /** Links from a word to an affix it bears. */
  readonly links: number;

  /** Prefixes among the affixes. */
  readonly prefixes: number;

  /** Affixes the run deleted because they no longer meet the minimums. */
  readonly removed: number;

  /** Suffixes among the affixes. */
  readonly suffixes: number;

  /** The affixes with the most words, the most first. */
  readonly topAffixes: TopAffix[];

  /** Distinct words the run scanned. */
  readonly words: number;
}

/** A statement run once per first or last letter. */
export interface LetterBatch {
  /** The query returning the letters, one `letter` column. */
  readonly letters: string;

  /** The parameters before the letter. */
  readonly parameters: unknown[];

  /** The statement, whose last parameter is the letter. */
  readonly sql: string;
}

/** One link phase: its affix kind, parameters and listener. */
export interface LinkBatch {
  /** Whether the phase links prefixes or suffixes. */
  readonly kind: "prefix" | "suffix";

  /** Who hears each committed chunk. */
  readonly onProgress: LinkProgress;

  /** The parameters before the letter. */
  readonly parameters: unknown[];
}

/** One committed chunk: the words with one first or last letter. */
export interface LinkChunk {
  /** Whether the chunk linked prefixes or suffixes. */
  readonly kind: "prefix" | "suffix";

  /** The first or last letter of the chunk's words. */
  readonly letter: string;

  /** Links the chunk wrote or changed. */
  readonly links: number;
}

/** Hears each committed chunk; a throw stops the run. */
export type LinkProgress = (chunk: LinkChunk) => void;

/** A word of one affix kind's letter chunk, with the affix it may bear. */
export interface SplitCandidate {
  /** The affix's spelling. */
  readonly form: string;

  /** The word's lemma. */
  readonly lemma: string;

  /** What is left of the lemma without the affix. */
  readonly stem: string;

  /** The id of the word row. */
  readonly wordId: string;
}

/** One split search: the affix kind, the letter of its words, the options. */
export interface SplitFind {
  /** Whether the search finds prefixes or suffixes. */
  readonly kind: "prefix" | "suffix";

  /** The first or last letter of the words searched. */
  readonly letter: string;

  /** The run's options. */
  readonly options: DiscoverAffixesOptions;
}

/** A word row found by one page of the split search. */
export interface SplitWord {
  /** The id of the word row. */
  readonly id: string;

  /** The lemma of the word. */
  readonly lemma: string;
}

/** An affix with the most words, as a run's summary names it. */
export interface TopAffix {
  /** Whether Wiktionary acknowledges the affix. */
  readonly attested: boolean;

  /** The affix's spelling, without hyphens. */
  readonly form: string;

  /** Whether it begins or ends the words that bear it. */
  readonly kind: "prefix" | "suffix";

  /** How many distinct lemmas bear it. */
  readonly wordCount: number;
}
