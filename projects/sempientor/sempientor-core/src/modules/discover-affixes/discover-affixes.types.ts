// 🏷️ Types

import type { discoverAffixesInputSchema } from "./discover-affixes.constants";
import type { z } from "zod";

/** What a discovery run may be told; omitted fields take their defaults. */
export type DiscoverAffixesInput = z.input<typeof discoverAffixesInputSchema>;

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
