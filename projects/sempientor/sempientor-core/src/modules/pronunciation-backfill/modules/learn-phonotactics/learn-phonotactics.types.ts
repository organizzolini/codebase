import type { learnPhonotacticsInputSchema } from "./learn-phonotactics.constants";
import type { SyllableSlot } from "@codebase/sempientor-db";
import type { z } from "zod";

// 🏷️ Types

/** One biphone row to write. */
export interface BiphoneRow {
  following: string;
  occurrences: number;
  preceding: string;
  probability: number;
}

/** What a learning run is told. */
export type LearnPhonotacticsInput = z.input<
  typeof learnPhonotacticsInputSchema
>;

/** What a learning run did. */
export interface LearnPhonotacticsSummary {
  /** Biphone rows the corpus supports. */
  biphones: number;
  /** Rows written or removed; zero when the corpus changed nothing. */
  rowsChanged: number;
  /** Segment rows the corpus supports. */
  segments: number;
  /** Word transcriptions learned from. */
  wordTranscriptionsLearned: number;
  /** Word transcriptions left out, with no clean syllable structure. */
  wordTranscriptionsSkipped: number;
}

/** Word counts per position and per pair, keyed by tab-joined parts. */
export interface PhonotacticCounts {
  biphones: Map<string, number>;
  segments: Record<SyllableSlot, Map<string, number>>;
}

/** One segment row to write. */
export interface SegmentRow {
  occurrences: number;
  probability: number;
  segment: string;
  slot: SyllableSlot;
  slotIndex: number;
}

/** One syllable's segments, split at its nucleus. */
export interface Syllable {
  coda: string[];
  nucleus: string[];
  onset: string[];
}

/** One syllable's positioned segments and adjacent pairs. */
export interface SyllableEvents {
  pairs: [preceding: string, following: string][];
  segments: { segment: string; slot: SyllableSlot; slotIndex: number }[];
}

/** A distinct transcription and how many words carry it. */
export interface TranscriptionRow {
  ipa: string;
  words: number;
}
