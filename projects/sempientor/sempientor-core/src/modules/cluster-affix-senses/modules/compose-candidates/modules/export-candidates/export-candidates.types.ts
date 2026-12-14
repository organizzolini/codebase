// 🏷️ Types

import type { exportCandidatesInputSchema } from "./export-candidates.constants";
import type { z } from "zod";

/** A reading with the evidence a reviewer needs. */
export interface CandidateEvidence {
  /** Whether the form breaks English spelling. */
  readonly breaksSpelling: boolean;

  /** The recorded definition, null until one is written. */
  readonly definition: null | string;

  /** The familiarity component, from zero to one. */
  readonly familiarity: number;

  /** The reading's form: the spelling of the coinage. */
  readonly form: string;

  /** The reading's id, which the review file names as the candidate. */
  readonly id: string;

  /** The judge's rating, 0.5 when unjudged. */
  readonly judgeRating: number;

  /** The judge's short label of the meaning, null until judged. */
  readonly meaningVerdict: null | string;

  /** Whether the form is a word but none of its senses is near the meaning. */
  readonly newSense: boolean;

  /** Whether the base word's part of speech is one the affix selects. */
  readonly partOfSpeechMatches: boolean;

  /** The morphemes composing the reading, in word order. */
  readonly parts: readonly CandidatePartEvidence[];

  /** The productivity component, from zero to one. */
  readonly productivity: number;

  /** The reading's decision, null while no one has decided it. */
  readonly reviewDecision: null | string;

  /** The reading's composed score, from zero to one. */
  readonly score: number;

  /** The typicality component, from zero to one. */
  readonly typicality: number;

  /** The existing word spelled this way, null if none. */
  readonly wordId: null | string;
}

/** One morpheme of a reading and the sense applied. */
export interface CandidatePartEvidence {
  /** The induced definition of the applied sense, if any. */
  readonly definition: null | string;

  /** The morpheme's spelling. */
  readonly form: string;

  /** Where the morpheme sits in a word. */
  readonly kind: string;
}

/** A survey and the batch of its readings to export. */
export type ExportCandidatesInput = z.input<typeof exportCandidatesInputSchema>;

/** The rendered export and what it holds. */
export interface ExportedCandidates {
  /** The readings exported, in rank order. */
  readonly candidates: readonly CandidateEvidence[];

  /** How many readings are in the batch. */
  readonly exported: number;

  /** The survey exported from. */
  readonly surveyId: string;

  /** The review file's text. */
  readonly text: string;

  /** How many readings survive, before the batch limit. */
  readonly total: number;
}
