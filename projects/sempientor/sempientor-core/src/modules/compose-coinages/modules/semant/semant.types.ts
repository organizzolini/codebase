// 🏷️ Types

import type { MorphemeInSequence } from "./modules/morphemize-word/morphemize-word.types";
import type { Synthesis } from "./modules/synthesize-definitions/synthesize-definitions.types";
import type { SEMANT_FORMATS, semantInputSchema } from "./semant.constants";
import type { z } from "zod";

/** The dictionary's senses of one entry of the word. */
export interface SemantDictionaryEntry {
  readonly etymologyNumber: number;
  readonly partOfSpeech: string;
  readonly senses: SemantDictionarySense[];
}

/** One sense of a dictionary entry. */
export interface SemantDictionarySense {
  readonly examples: string[];
  readonly gloss: string;
  readonly position: number;
}

/** An output format. */
export type SemantFormat = (typeof SEMANT_FORMATS)[number];

/** What a request may be told. */
export type SemantInput = z.input<typeof semantInputSchema>;

/** One explored reading of the word: its morphemes and what was inferred. */
export interface SemantReading {
  /** The summed use of the reading's affixes in stated decompositions. */
  readonly affixUsage: number;

  /** Why nothing was inferred, null when something was or none was sought. */
  readonly failure: null | string;
  readonly morphemes: MorphemeInSequence[];

  /** The reading's number as shown, counted from 1. */
  readonly sequence: number;

  /** Whether an attested word's etymology states the reading. */
  readonly stated: boolean;

  /** The inference, null when it failed or was not sought. */
  readonly synthesis: null | Synthesis;
}

/** A request once parsed: the word normalized and every default filled in. */
export type SemantRequest = z.output<typeof semantInputSchema>;

/** What the word means, from where, and how it was read. */
export interface SemantResult {
  readonly attested: boolean;

  /** The dictionary's definitions, only when they are the answer. */
  readonly dictionary: null | SemantDictionaryEntry[];
  readonly includeDictionary: boolean;
  readonly language: string;

  /** The model that inferred, null when none was asked. */
  readonly model: null | string;

  /** Says when forcing inference left out the word's own reading, else null. */
  readonly note: null | string;

  /** Whether a spent daily quota stopped the inference. */
  readonly quotaExhausted: boolean;
  readonly readings: SemantReading[];

  /** Model requests sent, at most one. */
  readonly requests: number;

  /** How many legal readings exist before the limit. */
  readonly sequencesFound: number;

  /** Where the answer comes from; none when the word cannot be read. */
  readonly source: "dictionary" | "none" | "synthesis";

  /** Whether the limit left readings out. */
  readonly truncated: boolean;
  readonly version: null | string;

  /** The normalized input word. */
  readonly word: string;
}

/** What a reading was inferred as, or why it was not. */
export interface SemantVerdict {
  readonly failure: null | string;
  readonly synthesis: null | Synthesis;
}
