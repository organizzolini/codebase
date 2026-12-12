// 🏷️ Types

import type {
  corpusEntrySchema,
  qualitySampleSchema,
} from "./retrieval-quality.constants";
import type { z } from "zod";

/** A sense with the id vectors and expectations are keyed by. */
export interface Candidate {
  /** The sense's id in the sample. */
  readonly id: string;

  /** Its vector. */
  readonly vector: readonly number[];
}

/** One lexicon entry's parts the corpus reads. */
export type CorpusEntry = z.infer<typeof corpusEntrySchema>;

/** The slice and candidate count of the funnel. */
export interface FunnelOptions {
  /** Rows the slice search keeps for the re-rank. */
  readonly candidates?: number;

  /** Leading dimensions the slice search compares. */
  readonly sliceDimensions?: number;
}

/** Whether a run passed, and what failed it. */
export interface QualityGate {
  /** What failed the run, empty when it passed. */
  readonly failures: string[];

  /** Whether every check held. */
  readonly passed: boolean;
}

/** What one check measured and whether it passed. */
export interface QualityReport {
  /** Exact cosine search over the whole corpus. */
  readonly exact: RetrievalMetrics;

  /** Slice search then full-vector re-rank, as production searches. */
  readonly funnel: RetrievalMetrics;

  /** The verdict. */
  readonly gate: QualityGate;

  /** The model that embedded the corpus. */
  readonly model: string;

  /** Queries run. */
  readonly queries: number;

  /** Senses in the corpus. */
  readonly senses: number;

  /** The implementation that embedded the corpus. */
  readonly version: string;
}

/** A frozen corpus and queries. */
export type QualitySample = z.infer<typeof qualitySampleSchema>;

/** A search's ordered result and the senses it should have found. */
export interface RankedQuery {
  /** The sense ids the query should find. */
  readonly expected: readonly string[];

  /** The sense ids the search returned, best first. */
  readonly ranking: readonly string[];
}

/** The scores of one search method over a sample's queries. */
export interface RetrievalMetrics {
  /** Mean reciprocal rank of each query's first expected sense. */
  readonly mrr: number;

  /** Share of queries finding an expected sense first. */
  readonly recallAtOne: number;

  /** Share of queries finding an expected sense in the top ten. */
  readonly recallAtTen: number;
}

/** A corpus sense with the synonyms its entry lists. */
export interface SampleRecord {
  /** The sense as the sample stores it. */
  readonly sense: QualitySample["senses"][number];

  /** The headwords the lexicon lists as its synonyms. */
  readonly synonyms: readonly string[];
}
