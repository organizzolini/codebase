// 🏷️ Types

import type { composeCandidatesInputSchema } from "./compose-candidates.constants";
import type { MorphemeKind } from "@codebase/sempientor-db";
import type { z } from "zod";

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

/** An affix sense and the parts of speech it takes and gives. */
export interface AffixSenseProfile {
  /** The affix the sense belongs to. */
  readonly affixId: string;

  /** The spelling of the affix, without hyphens. */
  readonly form: string;

  /** The affix's kind of position, prefix or suffix. */
  readonly kind: string;

  /** The sense's place among its affix's senses. */
  readonly position: number;

  /** Parts of speech of the words the sense forms. */
  readonly produces: string[];

  /** Parts of speech of the bases the sense attaches to. */
  readonly selects: string[];

  /** The sense. */
  readonly senseId: string;

  /** How many attested occurrences realize the sense. */
  readonly weight: number;
}

/** A root a sense may be applied to. */
export interface Base {
  readonly form: string;
  readonly morphemeId: string;
}

/** What a composition run may be told. */
export type ComposeCandidatesInput = z.input<
  typeof composeCandidatesInputSchema
>;

/** What one composition run did, with one entry per sense that composed. */
export interface ComposeCandidatesSummary {
  /** Forms the run added to the survey. */
  readonly candidatesCreated: number;

  /** Forms the survey already held, left as they were. */
  readonly candidatesExisting: number;

  /** Forms of the survey no attested word occupies, after the run. */
  readonly candidatesGap: number;

  /** Forms of the survey an attested word occupies, after the run. */
  readonly candidatesOccupied: number;

  /** Occupant links the run added to the survey. */
  readonly occupanciesCreated: number;

  /** The senses applied, heaviest first. */
  readonly senses: SenseComposition[];

  /** Senses skipped because their members show no base to attach to. */
  readonly sensesSkipped: number;

  /** Senses left out for fewer members than the productivity threshold. */
  readonly sensesUnproductive: number;

  /** The survey the candidates belong to. */
  readonly surveyId: string;
}

/** A candidate form and its parts, in word order. */
export interface Derivation {
  readonly form: string;

  readonly parts: DerivationPart[];
  /** Parts of speech the form offers the next affix. */
  readonly produces: readonly string[];
}

/** A root or affix of a derivation, with its sense. */
export interface DerivationPart {
  /** The affix, null for a root. */
  readonly affixId: null | string;
  readonly position: number;

  /** The root morpheme, null for an affix. */
  readonly rootId: null | string;
  readonly senseId: null | string;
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

/** A sense's profile with what it added to the survey. */
export interface SenseComposition extends AffixSenseProfile {
  readonly created: number;

  /** How many affixes the forms it composed carry. */
  readonly depth: number;
  readonly existing: number;

  /** Whether the per-sense cap left bases unused. */
  readonly truncated: boolean;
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
