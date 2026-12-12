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

  /** Definitions written by this run. */
  readonly induced: number;

  /** The model that defined them, null when no sense needed one. */
  readonly model: null | string;

  /** Whether the daily quota ended the run early. */
  readonly quotaExhausted: boolean;

  /** Senses left alone for having a definition already. */
  readonly skipped: number;

  /** The implementation that defined them, null when no sense needed one. */
  readonly version: null | string;
}

/** A sense a run left without a definition, and why. */
export interface InductionFailure {
  /** The affix's spelling. */
  readonly form: string;

  /** The affix's kind of position. */
  readonly kind: string;

  /** The sense's place among its affix's senses. */
  readonly position: number;

  /** What went wrong. */
  readonly reason: string;

  /** The sense row. */
  readonly senseId: string;
}

/** A sense waiting for a definition. */
export interface PendingMorphemeSense {
  readonly form: string;
  readonly id: string;
  readonly kind: string;
  readonly position: number;
}
