// 🏷️ Types

import type { embedSensesInputSchema } from "./embed-senses.constants";
import type { z } from "zod";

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

  /** The model that embedded them. */
  readonly model: string;

  /** Whether the daily quota ended the run early. */
  readonly quotaExhausted: boolean;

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
}
