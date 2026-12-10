import type { scoreOptionsSchema } from "./score-wordlikeness.constants";
import type { SyllableSlot } from "@codebase/sempientor-db";
import type { z } from "zod";

// 🏷️ Types

/** One learned pair probability, as the table stores it. */
export interface BiphoneProbability {
  following: string;
  preceding: string;
  probability: number;
}

/** What a score is told. */
export type ScoreOptions = z.input<typeof scoreOptionsSchema>;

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
  segments: ReadonlyMap<string, number>;
}

/** How English a sequence sounds, from the learned statistics. */
export interface WordlikenessScore {
  /** Mean log probability of the segment and pair evidence, each averaged alone. */
  logProbability: number;
  /** `exp(logProbability)`, between 0 and 1; higher sounds more English. */
  score: number;
  /** Segments and pairs the model has no row for, scored at the floor. */
  unseen: number;
}
