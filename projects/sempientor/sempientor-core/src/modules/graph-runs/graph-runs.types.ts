// 🏷️ Types

import type { ThreadStart } from "@codebase/inference";
import type { CompiledStateGraph } from "@langchain/langgraph";

/** The compiled batch loop. */
export type BatchGraph<State extends BatchState> = CompiledStateGraph<
  BatchGraphState<State>,
  Partial<BatchGraphState<State>>,
  "__start__" | "run-batch"
>;

/** What the batch loop keeps: the batch state and whether the last batch said done. */
export interface BatchGraphState<State extends BatchState> {
  batch: State;
  finished: boolean;
}

/** What one batch changes: the new cursor and count, and any other state. */
export type BatchResult<State extends BatchState> = Partial<State> &
  Pick<State, "cursor" | "processed">;

/** The state every batch loop keeps; a resumed run reads it back. */
export interface BatchState {
  /** The most batches this invocation may run; `null` is unlimited. */
  budget: null | number;

  /** Where the next batch starts; `null` before the first. */
  cursor: null | string;

  /** Items finished so far. */
  processed: number;
}

/** A run's thread: the config to invoke with, and whether it picks one up. */
export interface GraphRun {
  readonly configuration: ThreadStart["configuration"];

  /** `true` when an unfinished thread was found. */
  readonly resumed: boolean;

  readonly threadId: string;
}

/** What names a run: the command and its arguments. */
export interface GraphRunKey {
  readonly arguments: Record<string, unknown>;
  readonly command: string;
}
