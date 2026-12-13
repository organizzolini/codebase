// 🏷️ Types

import type { BATCH_NODE } from "./graph-runs.constants";
import type { ThreadStart } from "@codebase/inference";
import type { CompiledStateGraph } from "@langchain/langgraph";

/** The compiled batch loop. */
export type BatchGraph<State extends BatchState> = CompiledStateGraph<
  BatchGraphState<State>,
  Partial<BatchGraphState<State>>,
  "__start__" | typeof BATCH_NODE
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
  /** Items this invocation may still process, which each batch lowers; `null` is unlimited. */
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

/** What `run` is given besides the graph and key. */
export interface GraphRunOptions<State extends BatchState> {
  /** Items this invocation may process before it stops; `null` is unlimited. */
  readonly budget: null | number;

  /** The state a new thread starts from. */
  readonly initial: Omit<State, "budget">;
}

/** How one invocation ended. */
export interface GraphRunOutcome<State extends BatchState> {
  /** `true` only when `nextBatch` said it was done. */
  readonly finished: boolean;

  /** `true` when an unfinished thread was picked up. */
  readonly resumed: boolean;

  /** The state the thread was left in. */
  readonly state: State;

  /** What cut the invocation short, when it did not finish. */
  readonly stoppedBy?: "budget" | "quota";

  readonly threadId: string;
}

/** A batch of a file's lines and where the next one starts. */
export interface LineBatch {
  readonly lines: string[];
  readonly nextByteOffset: number;
}

/** One line of a file and where the next one starts. */
export interface LineRead {
  readonly line: string;
  readonly nextByteOffset: number;
}

/** What the thread of a one-off run keeps: its answer once it is made. */
export interface OnceState<Result extends object> extends BatchState {
  readonly answer: null | Result;
}

/** What `runFile` is given: the file, and what each batch of its lines does. */
export interface RunFileInput<Result> {
  /** Names the run beyond the file's name and size, such as a language. */
  readonly arguments?: Record<string, unknown>;

  /** Lines per batch; defaults to the line batch size constant. */
  readonly batchSize?: number | undefined;

  /** The command that owns the run. */
  readonly command: string;

  /** What each batch of lines does, in its own transaction where it writes. */
  readonly commit: (lines: string[]) => Promise<Result>;

  /** The file to read, resumed by byte offset. */
  readonly file: string;
}

/** What one `runFile` invocation did. */
export interface RunFileOutcome<Result> {
  /** What each batch this invocation ran returned, in order. */
  readonly results: Result[];

  /** Lines an earlier invocation of the same thread had already read. */
  readonly resumedFrom: number;
}
