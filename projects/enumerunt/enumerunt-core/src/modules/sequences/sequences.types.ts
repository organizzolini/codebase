// 🏷️ Types

import type { TagSlug } from "../classify/classify.types";

/** A known fate that replaces the computed one for one value. */
export interface FateException {
  computed: TagSlug;
  known: TagSlug;
  source: string;
  value: bigint;
}

/** Limits that end a sequence as unresolved. */
export interface SequenceCaps {
  /** Most terms listed before the sequence stops as unresolved. */
  maxSteps: number;
  /** Largest term factorized; a larger term ends the sequence. */
  maxValue: bigint;
}

/** Where a sequence ends: its terms, cycle, and any cap. */
export interface SequenceFate {
  capped: boolean;
  cycle?: bigint[];
  steps: bigint[];
  tag: TagSlug;
}

/** The rule: sigma(n) - n, or one less for quasi-aliquot. */
export type SequenceKind = "aliquot" | "quasi-aliquot";
