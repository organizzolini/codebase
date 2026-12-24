import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";
import type { Worker } from "node:worker_threads";

// 🏷️ Types

/** One thread, and the replies it still owes, oldest first. */
export interface DrawPoolThread {
  /** Why it can answer no more, once it cannot. */
  failure: Error | undefined;
  readonly owed: {
    readonly reject: (error: Error) => void;
    readonly resolve: (reply: DrawWorkerReply) => void;
  }[];
  readonly worker: Worker;
}

/** A meander to measure, by the Code it is stored under. */
export interface DrawWorkerItem {
  readonly code: string;
  readonly isHardcoded: boolean;
}

/** A worker's answer or failure for one {@link DrawWorkerTask}. */
export type DrawWorkerReply =
  | { readonly codes: readonly string[] }
  | { readonly error: string }
  | { readonly records: readonly MeanderRecord[] };

/** A batch of orbit minima to spell, or of meanders to measure. */
export type DrawWorkerTask =
  | { readonly items: readonly DrawWorkerItem[]; readonly shape: MeanderShape }
  | { readonly masks: readonly number[]; readonly shape: MeanderShape };
