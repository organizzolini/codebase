// 🏷️ Types

import type { LineChunks } from "../../../../../../../resumable-lines/resumable-lines.types";
import type { attestCandidatesInputSchema } from "./attest-candidates.constants";
import type { z } from "zod";

/** Whether each source attests one pending candidate. */
export interface AttestationFinding {
  readonly candidateId: string;
  readonly corpus: boolean;
  readonly lexicon: boolean;
}

/** What an attestation run is asked. */
export type AttestCandidatesInput = z.input<typeof attestCandidatesInputSchema>;

/** What one run did; counts cover the candidates it assayed. */
export interface AttestCandidatesSummary {
  /** Candidates assayed, whatever the verdict. */
  readonly assayed: number;

  /** Candidates the lexicon and the corpus both attest, failed. */
  readonly both: number;

  /** Candidates only the corpus attests, failed. */
  readonly corpusOnly: number;

  /** Candidates only the lexicon attests, failed. */
  readonly lexiconOnly: number;

  /** Candidates neither source attests, passed. */
  readonly passed: number;
}

/** A local corpus file and its language. */
export interface LoadFrequenciesFileInput {
  /** The language code of the corpus; defaults to en. */
  readonly language?: string | undefined;

  /** The tab-separated corpus file. */
  readonly path: string;
}

/** One corpus stream with its language and checkpoint name. */
export interface LoadFrequenciesInput {
  /** Lines per transaction; defaults to the resumable lines batch size. */
  readonly batchSize?: number | undefined;

  /** Names the stream, so a rerun finds its checkpoint; a new snapshot needs a new name. */
  readonly identity: string;

  /** The language code of the corpus; defaults to en. */
  readonly language?: string | undefined;

  /** The stream's text: one tab-separated word and count per line. */
  readonly stream: LineChunks;
}

/** What one load did; counts cover committed batches only. */
export interface LoadFrequenciesSummary {
  /** Lines of the stream the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not a word, a tab and a count, skipped. */
  readonly malformed: number;

  /** Lines the committed batches of an earlier run already covered, skipped. */
  readonly resumedFrom: number;

  /** Rows upserted, after repeated words in a batch collapsed to the last. */
  readonly rowsWritten: number;
}

/** A corpus line's reading. */
export type ParsedFrequencyLine =
  | { readonly kind: "blank" }
  | { readonly kind: "malformed" }
  | {
      readonly kind: "row";
      readonly occurrences: number;
      readonly word: string;
    };
