// 🏷️ Types

/** What `listThreads` filters and limits by. */
export interface ListThreadsOptions {
  /** How many threads at most, newest first. */
  readonly limit: number;
  /** Only threads whose checkpoint metadata contains all of this. */
  readonly metadata?: Record<string, unknown>;
}

/** What `readThread` can add. */
export interface ReadThreadOptions {
  /** The state channel that holds the messages, read for each step; absent, no steps are read. */
  readonly messagesChannel?: string;
}

/** A thread read whole. */
export interface ThreadDetails extends ThreadSummary {
  /** Each step's messages, oldest first, when asked for. */
  readonly steps?: readonly ThreadStep[];
}

/** One row of the thread query. */
export interface ThreadRow {
  readonly last_step: number;
  readonly metadata: Record<string, unknown>;
  readonly started_at: string;
  readonly thread_id: string;
}

/** How a thread ended, worked out from its newest checkpoint. */
export type ThreadStatus = "completed" | "failed" | "incomplete";

/** The messages one step added to a thread. */
export interface ThreadStep {
  readonly messages: readonly unknown[];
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
