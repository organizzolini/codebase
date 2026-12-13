// 🏷️ Types

import type { EntityManager } from "typeorm";

/** Text or bytes in order, with the return and next types fixed. */
export type LineChunks = AsyncIterable<string | Uint8Array, void, undefined>;

/** A local file as a stream and its checkpoint name. */
export interface LinesFile {
  /** The file's name and size. */
  readonly identity: string;

  /** The file's bytes. */
  readonly stream: LineChunks;
}

/** One stream to read in committed batches. */
export interface ResumableLinesInput<Result> {
  /** Lines per transaction; defaults to the batch size constant. */
  readonly batchSize?: number | undefined;

  /** Names the stream's checkpoint; a new snapshot needs a new name. */
  readonly checkpoint: string;

  /** Writes one batch in the transaction that moves the checkpoint. */
  readonly commit: (lines: string[], manager: EntityManager) => Promise<Result>;

  /** The stream's bytes or text, split into lines by the service. */
  readonly stream: LineChunks;
}

/** What a read committed. */
export interface ResumableLinesResult<Result> {
  /** What each committed batch returned, in order. */
  readonly batches: Result[];

  /** Lines an earlier run already committed, skipped. */
  readonly resumedFrom: number;
}
