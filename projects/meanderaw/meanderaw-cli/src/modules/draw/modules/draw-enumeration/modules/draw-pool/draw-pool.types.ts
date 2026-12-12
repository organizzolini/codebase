import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";

// 🏷️ Types

/** A worker's records or failure for one {@link DrawWorkerTask}. */
export type DrawWorkerReply =
  | { readonly error: string }
  | { readonly records: readonly MeanderRecord[] };

/** A batch of orbit minima for a worker to draw. */
export interface DrawWorkerTask {
  readonly masks: readonly number[];
  readonly shape: MeanderShape;
}
