// 🏷️ Types

import type { discoverAffixesInputSchema } from "./discover-affixes.constants";
import type { z } from "zod";

/** What a discovery run may be told; omitted fields take their defaults. */
export type DiscoverAffixesInput = z.input<typeof discoverAffixesInputSchema>;

/** A discovery run's input once its defaults are filled in. */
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

  /** Distinct words the run scanned. */
  readonly words: number;
}

/** A statement run once for each first or last letter, so no run holds every word's substrings at once. */
export interface LetterBatch {
  /** The query returning the letters, one `letter` column. */
  readonly letters: string;

  /** The parameters before the letter. */
  readonly parameters: unknown[];

  /** The statement, whose last parameter is the letter. */
  readonly sql: string;
}

/** One phase of the link run: the kind of affix, the parameters before the letter, and who hears each commit. */
export interface LinkBatch {
  /** Whether the phase links prefixes or suffixes. */
  readonly kind: "prefix" | "suffix";

  /** Who hears each committed chunk. */
  readonly onProgress: LinkProgress;

  /** The parameters before the letter. */
  readonly parameters: unknown[];
}

/** One committed chunk of the link phase: the words that begin or end with one letter. */
export interface LinkChunk {
  /** Whether the chunk linked prefixes or suffixes. */
  readonly kind: "prefix" | "suffix";

  /** The first or last letter of the chunk's words. */
  readonly letter: string;

  /** Links the chunk wrote or changed. */
  readonly links: number;
}

/** Called after each chunk commits; a throw stops the run, and a rerun finishes it. */
export type LinkProgress = (chunk: LinkChunk) => void;
