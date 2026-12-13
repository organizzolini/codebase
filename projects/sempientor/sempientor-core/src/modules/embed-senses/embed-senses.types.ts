// 🏷️ Types

import type { embedSensesInputSchema } from "./embed-senses.constants";
import type { z } from "zod";

/** What every batch of one run is given besides its state. */
export interface BatchOptions {
  batchSize: number;
  dimensions: number;
  tally: Tally;
}

/** What an embedding run may be told; omitted fields take their defaults. */
export type EmbedSensesInput = z.input<typeof embedSensesInputSchema>;

/** What one run did; counts cover committed batches only. */
export interface EmbedSensesSummary {
  /** Requests the run sent to the model. */
  readonly batches: number;

  /** Dimensions the run asked for and stored. */
  readonly dimensions: number;

  /** Senses embedded and written by this run. */
  readonly embedded: number;

  /** Whether every sense is embedded, so the run has nothing left to resume. */
  readonly finished: boolean;

  /** The model that embedded them. */
  readonly model: string;

  /** Whether the daily quota ended the run early. */
  readonly quotaExhausted: boolean;

  /** Whether this run picked up an unfinished one from an earlier invocation. */
  readonly resumed: boolean;

  /** Senses left alone because their model and dimensions already match. */
  readonly skipped: number;

  /** The implementation that embedded them. */
  readonly version: string;
}

/** A sense that needs embedding, with the words it is embedded from. */
export interface PendingSense {
  /** The definition text of the sense. */
  readonly gloss: string;

  /** The sense's primary key. */
  readonly id: string;

  /** The headword of the sense's word. */
  readonly lemma: string;

  /** The part of speech of the sense's word. */
  readonly partOfSpeech: string;

  /** The widest morpheme count among the word's morphemes; 0 when it has none. */
  readonly width: number;
}

/** What one run has sent and written so far, which the summary reports. */
export interface Tally {
  batches: number;
  embedded: number;
}
