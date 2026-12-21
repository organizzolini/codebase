import type { modelOptionsSchema } from "./score-wordlikeness.constants";
import type { SyllableSlot } from "@codebase/sempientor-db";
import type { z } from "zod";

// 🏷️ Types

/** One learned pair probability, as the table stores it. */
export interface BiphoneProbability {
  following: string;
  preceding: string;
  probability: number;
}

/** What building a model is told. */
export type ModelOptions = z.input<typeof modelOptionsSchema>;

/** One learned segment probability, as the table stores it. */
export interface SegmentProbability {
  probability: number;
  segment: string;
  slot: SyllableSlot;
  slotIndex: number;
}

/** The learned probabilities in memory, keyed by position or pair. */
export interface WordlikenessModel {
  biphones: ReadonlyMap<string, number>;
  /** Probability of an unseen event: below half of every seen one. */
  floor: number;
  segments: ReadonlyMap<string, number>;
}

/** How English a sequence sounds, from the learned statistics. */
export interface WordlikenessScore {
  /** Mean log probability of the segment and pair evidence, each averaged alone. */
  logProbability: number;
  /** `exp(logProbability)`, between 0 and 1; higher sounds more English. */
  score: number;
  /** Segments and pairs with no learned row, scored at the floor. */
  unseen: number;
}
