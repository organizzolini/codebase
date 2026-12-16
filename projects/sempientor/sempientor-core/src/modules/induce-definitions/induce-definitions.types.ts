// 🏷️ Types

import type { induceDefinitionsInputSchema } from "./induce-definitions.constants";
import type { z } from "zod";

/** The words and affix a definition is written from. */
export interface AffixEvidence {
  /** The affix's spelling, without hyphens. */
  readonly form: string;

  /** The affix's kind of position. */
  readonly kind: string;

  /** All the sense's attested words, of which `words` shows some. */
  readonly totalWords: number;

  /** The shown words, with their glosses. */
  readonly words: readonly EvidenceWord[];
}

/** A run's input after its checks, defaults filled. */
export type CheckedInduceDefinitionsInput = z.output<
  typeof induceDefinitionsInputSchema
>;

/** An attested word and its dictionary glosses. */
export interface EvidenceWord {
  /** Dictionary glosses of the word, shortened. */
  readonly glosses: readonly string[];

  /** The headword. */
  readonly lemma: string;

  /** The word's part of speech. */
  readonly partOfSpeech: string;
}

/** What an induction run may be told. */
export type InduceDefinitionsInput = z.input<
  typeof induceDefinitionsInputSchema
>;

/** What an induction run did. */
export interface InduceDefinitionsSummary {
  /** Senses left undefined, each with its reason. */
  readonly failures: InductionFailure[];

  /** Whether every morpheme is induced, so the run has nothing left to resume. */
  readonly finished: boolean;

  /** Definitions written by this run. */
  readonly induced: number;

  /** The model that defined them, null when no sense needed one. */
  readonly model: null | string;

  /** Morphemes this run clustered and wrote. */
  readonly morphemes: number;

  /** Whether the daily quota ended the run early. */
  readonly quotaExhausted: boolean;

  /** Whether this run picked up an unfinished one from an earlier invocation. */
  readonly resumed: boolean;

  /** Senses left alone for having a definition already. */
  readonly skipped: number;

  /** The implementation that defined them, null when no sense needed one. */
  readonly version: null | string;
}

/** A sense a run left without a definition, and why. */
export interface InductionFailure {
  /** The morpheme's spelling. */
  readonly form: string;

  /** The morpheme's kind of position. */
  readonly kind: string;

  /** The morpheme row. */
  readonly morphemeId: string;

  /** The sense's place among its morpheme's senses. */
  readonly position: number;

  /** What went wrong. */
  readonly reason: string;
}

/** What one run has done so far, which the summary reports. */
export interface Tally {
  asked: boolean;
  failures: InductionFailure[];
  induced: number;
  morphemes: number;
  skipped: number;

  /** Timeouts since the model last answered. */
  timeouts: number;
}
