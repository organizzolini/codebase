// 🏷️ Types

import type { morphemizeWordInputSchema } from "./morphemize-word.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

/** A discovered prefix or suffix. */
export interface Affix {
  readonly form: string;
  readonly kind: "prefix" | "suffix";

  /** The affix's id. */
  readonly morphemeId: string;

  /** How many words bear the affix. */
  readonly usage: number;
}

/** An induced sense of an affix, or of any non-root morpheme. */
export interface AffixSense {
  /** The induced definition, null until a model induces it. */
  readonly definition: null | string;

  /** How many attested occurrences realize the sense. */
  readonly members: number;

  /** The sense's place among its morpheme's senses. */
  readonly position: number;
  readonly senseId: string;
  readonly source: "induced";
}

/** One morpheme of a sequence, with every sense it carries. */
export interface MorphemeInSequence {
  readonly form: string;
  readonly kind: MorphemeKind;

  /** The affix or root morpheme id, null for an unstated root. */
  readonly morphemeId: null | string;

  /** Lexicon senses for a root, induced senses for any other kind. */
  readonly senses: (AffixSense | WordSense)[];
}

/** One legal way to read the word as morphemes, in word order. */
export interface MorphemeSequence {
  /** The summed count of words bearing its affixes. */
  readonly affixUsage: number;

  readonly morphemes: MorphemeInSequence[];

  /** Whether an attested word's etymology states this reading. */
  readonly stated: boolean;
}

/** What reading a word as morphemes found. */
export interface MorphemizedWord {
  /** Whether an English-or-given-language word is spelled as the input. */
  readonly attested: boolean;

  /** The attested senses of the word itself, empty when it is not attested. */
  readonly attestedSenses: WordSense[];
  readonly language: string;

  /** The legal sequences, best first, at most the limit. */
  readonly sequences: MorphemeSequence[];

  /** How many legal sequences exist before the limit. */
  readonly sequencesFound: number;

  /** Whether the limit left sequences out. */
  readonly truncated: boolean;

  /** The normalized input word. */
  readonly word: string;
}

/** What a request may be told. */
export type MorphemizeWordInput = z.input<typeof morphemizeWordInputSchema>;

/** An affix piece of a sequence, always a stored morpheme. */
export interface PlainAffixPiece {
  readonly form: string;
  readonly kind: Exclude<MorphemeKind, "root">;
  readonly morphemeId: string;
  readonly usage: number;
}

/** A morpheme before its senses are loaded. */
export type PlainMorpheme = PlainAffixPiece | PlainRootPiece;

/** A root piece; no morpheme row if no etymology states it. */
export interface PlainRootPiece {
  readonly form: string;
  readonly kind: "root";
  readonly morphemeId: null | string;
  readonly usage: number;
}

/** A sequence before its senses are loaded. */
export interface PlainSequence {
  readonly affixUsage: number;
  readonly morphemes: PlainMorpheme[];
  readonly stated: boolean;
}

/** An attested root some segmentation may leave. */
export interface RootForm {
  readonly form: string;
  readonly morphemeId: null | string;
}

/** A segmentation of a word, all in word order. */
export interface Split {
  readonly prefixes: Affix[];
  readonly root: string;
  readonly suffixes: Affix[];
}

/** One morpheme of a split of the word, as the database returns it. */
export interface SplitPartRow {
  readonly form: string;

  /** Whether Wiktionary's etymology lists the split, else it was discovered. */
  readonly inWiktionary: boolean;
  readonly kind: MorphemeKind;
  readonly morphemeId: string;
  readonly position: number;

  /** The word and split number, which name one split. */
  readonly splitId: string;
  readonly usage: number;
}

/** A dictionary sense of a word, with the entry it belongs to. */
export interface WordSense {
  readonly etymologyNumber: number;
  readonly examples: string[];
  /** The dictionary's definition text. */
  readonly gloss: string;
  readonly partOfSpeech: string;
  readonly position: number;
  readonly senseId: string;
  readonly source: "lexicon";
  readonly wordId: string;
}

/** A sense row; an entry with no sense has null sense fields. */
export interface WordSenseRow {
  readonly etymologyNumber: number;
  readonly examples: null | string[];
  readonly form: string;
  readonly gloss: null | string;
  readonly partOfSpeech: string;
  readonly position: null | number;
  readonly senseId: null | string;
  readonly wordId: string;
}
