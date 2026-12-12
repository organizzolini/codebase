// 🏷️ Types

import type { similarSensesInputSchema } from "./similar-senses.constants";
import type { z } from "zod";

/** A search input after its checks, defaults filled. */
export type CheckedSimilarSensesInput = z.output<
  typeof similarSensesInputSchema
>;

/** One result: a sense and its cosine similarity to the query. */
export interface SimilarSense {
  /** The matching sense's id. */
  readonly senseId: string;

  /** Cosine similarity on the full vector; 1 is the same direction. */
  readonly similarity: number;
}

/** What a search may be told; `count` defaults to ten. */
export type SimilarSensesInput = z.input<typeof similarSensesInputSchema>;
