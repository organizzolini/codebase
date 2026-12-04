import type { THREAD_FORMATS } from "./thread.constants";

// 🏷️ Types

/** What `listThreads` filters and limits by. */
export interface ListThreadsOptions {
  /** How many threads at most, newest first. */
  readonly limit: number;
  /** Only threads whose checkpoint metadata contains all of this. */
  readonly metadata?: Record<string, unknown>;
}

/** What reading a thread's steps can add. */
export interface ReadThreadOptions {
  /** The state channel holding the messages; absent, steps carry none. */
  readonly messagesChannel?: string;
}

/** What `renderThread` reads and how it writes. */
export interface RenderThreadOptions extends ReadThreadOptions {
  /** The text to produce. */
  readonly format: ThreadFormat;
}

/** A thread read whole: its summary and every step. */
export interface ThreadDetails extends ThreadSummary {
  /** Each step, oldest first. */
  readonly steps: readonly ThreadStep[];
}

/** The text a thread can be written as. */
export type ThreadFormat = (typeof THREAD_FORMATS)[number];

/** One row of the thread query. */
export interface ThreadRow {
  readonly last_step: number;
  readonly metadata: Record<string, unknown>;
  readonly started_at: string;
  readonly thread_id: string;
}

/** How a thread ended, worked out from its newest checkpoint. */
export type ThreadStatus = "completed" | "failed" | "incomplete";

/** One step: the nodes that ran and the messages they added. */
export interface ThreadStep {
  /** What the step added to the messages channel. */
  readonly messages: readonly unknown[];
  /** The nodes that ran in the step. */
  readonly nodes: readonly string[];
  /** The superstep that produced them. */
  readonly step: number;
}

/** A thread as the history lists it. */
export interface ThreadSummary {
  /** The failed task's message, when the thread failed. */
  readonly errorMessage?: string;
  /** What the application saved on the thread's checkpoints. */
  readonly metadata: Record<string, unknown>;
  readonly startedAt: Date;
  readonly status: ThreadStatus;
  /** Supersteps completed. */
  readonly stepCount: number;
  readonly threadId: string;
  /** The newest checkpoint's state, without LangGraph's own channels. */
  readonly values: Record<string, unknown>;
}
