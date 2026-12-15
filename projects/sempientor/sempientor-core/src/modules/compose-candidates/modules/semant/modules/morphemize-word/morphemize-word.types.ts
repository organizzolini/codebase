// 🏷️ Types

import type {
  MorphemeSequence,
  WordSense,
} from "../../../../compose-candidates.types";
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

/** One part of a stated decomposition, as the database returns it. */
export interface StatedPartRow {
  readonly form: string;
  readonly kind: MorphemeKind;
  readonly morphemeId: string;
  readonly morphemizationId: string;
  readonly position: number;
  readonly usage: number;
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
