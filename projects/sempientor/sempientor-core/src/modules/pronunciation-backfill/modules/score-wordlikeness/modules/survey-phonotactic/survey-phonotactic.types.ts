import type { surveyPhonotacticInputSchema } from "./survey-phonotactic.constants";
import type { z } from "zod";

// 🏷️ Types

/** The segments and pairs the corpus shows often enough. */
export interface Inventory {
  /** Adjacent pairs, tab-joined, edge markers included. */
  pairs: ReadonlySet<string>;
  /** Segments at each position, keyed by slot and index, in code unit order. */
  positions: ReadonlyMap<string, readonly string[]>;
}

/** A distinct transcription and the words that carry it. */
export interface OccupantRow {
  ipa: string;
  wordIds: string[];
}

/** One gap row: a sequence, its score and the word that carries its sound, if any. */
export interface PhonotacticGapRow {
  form: string;
  score: number;
  wordId: null | string;
}

/** A run of segments in one slot, and its last segment. */
export interface PhonotacticRun {
  /** The run's last segment, or the one before the run when it is empty. */
  last: string;
  segments: string[];
}

/** A sequence with how English it sounds, attested or not. */
export interface RankedGap {
  /** The sequence as a slashed transcription without stress. */
  form: string;
  /** Wordlikeness, between 0 and 1. */
  score: number;
  /** Segments and pairs the corpus never shows. */
  unseen: number;
}

/** What ranking the enumerated sequences found. */
export interface SequenceRanking {
  /** Attested sequences with their scores, in enumeration order. */
  attested: RankedGap[];
  /** How many sequences the bounds allow. */
  enumerated: number;
  /** The unattested sequences kept, highest score first. */
  gaps: RankedGap[];
  /** How many sequences no word occupies, before the cap. */
  unattested: number;
}

/** The most each slot may hold. */
export interface SlotBounds {
  maximumCoda: number;
  maximumNucleus: number;
  maximumOnset: number;
}

/** What a phonotactic survey may be told. */
export type SurveyPhonotacticInput = z.input<
  typeof surveyPhonotacticInputSchema
>;

/** What one phonotactic survey run did. */
export interface SurveyPhonotacticSummary {
  /** Gap rows the run added to the survey. */
  readonly candidatesCreated: number;

  /** Forms the survey already held, left as they were. */
  readonly candidatesExisting: number;

  /** Forms of the survey no attested word occupies, after the run. */
  readonly candidatesGap: number;

  /** Forms of the survey an attested word occupies, after the run. */
  readonly candidatesOccupied: number;

  /** The gaps recorded, highest score first. */
  readonly gaps: RankedGap[];

  /** Distinct English transcriptions the parser rejected, so no sequence is occupied by them. */
  readonly occupantsSkipped: number;

  /** Enumerated sequences an attested word occupies. */
  readonly sequencesAttested: number;

  /** Sequences the bounds and the corpus allow. */
  readonly sequencesEnumerated: number;

  /** Enumerated sequences no word occupies, before the cap. */
  readonly sequencesUnattested: number;

  /** The survey the candidates belong to. */
  readonly surveyId: string;

  /** Whether the cap left unattested sequences out. */
  readonly truncated: boolean;
}
