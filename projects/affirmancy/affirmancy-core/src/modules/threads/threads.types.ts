import type { ThreadKind } from "../research-graph/research-graph.types";
import type {
  modelCallSchema,
  threadMetadataSchema,
  threadStateSchema,
} from "./threads.constants";
import type {
  ThreadFormat,
  ThreadStatus,
  ThreadStep,
  ThreadSummary,
  TokenUsage,
} from "@codebase/inference";
import type { z } from "zod";

// 🏷️ Types

/** An affirmancy thread read back, with its table row. */
export interface LoadedThread {
  readonly metadata: z.infer<typeof threadMetadataSchema>;
  readonly row: ThreadRow;
  readonly state: ThreadState;
  readonly steps?: readonly ThreadStep[] | undefined;
  readonly thread: ThreadSummary;
}

/** A text the thread wrote, with its title. */
export interface ThreadDocument {
  readonly text: string;
  readonly title: string;
}

/** How one grammar went, with every affirmation judged for it. */
export interface ThreadGrammar {
  readonly grammarId: string;
  /** The grammar's name, as the prompts name it. */
  readonly name: string;
  /** Absent while the grammar is still being written. */
  readonly outcome?: NonNullable<ThreadState["outcomes"]>[number];
  readonly reviews: NonNullable<ThreadState["reviews"]>;
}

/** What `listThreads` filters and limits by. */
export interface ThreadListOptions {
  readonly kind?: ThreadKind;
  /** How many threads at most, newest first. */
  readonly limit: number;
  readonly subjectSlug?: string;
}

/** One model call as the state keeps it. */
export type ThreadModelCall = z.infer<typeof modelCallSchema>;

/** What `renderThread` reads and how it writes. */
export interface ThreadRenderOptions extends ThreadViewOptions {
  /** The text to produce. */
  readonly format: ThreadViewFormat;
}

/** A thread as `listThreads` shows it. */
export interface ThreadRow {
  readonly kind: ThreadKind;
  readonly startedAt: Date;
  readonly status: ThreadStatus;
  readonly stepCount: number;
  readonly subjectSlug: string;
  readonly subjectType: string;
  readonly threadId: string;
  readonly totalTokens: number;
}

/** The final state a viewer reads. */
export type ThreadState = z.infer<typeof threadStateSchema>;

/** One column of the thread table. */
export interface ThreadTableColumn {
  readonly cell: (thread: ThreadRow) => string;
  readonly heading: string;
  readonly numeric: boolean;
}

/** A thread read back from its checkpoints. */
export interface ThreadView extends ThreadRow {
  readonly documents: readonly ThreadDocument[];
  /** The failed step's message, when the thread failed. */
  readonly errorMessage?: string;
  /** Affirmation threads only: each grammar that was started. */
  readonly grammars: readonly ThreadGrammar[];
  readonly sources?: string;
  /** Only when `includeMessages` was asked for. */
  readonly steps?: readonly ThreadViewStep[];
  readonly subjectId: string;
  readonly tokenUsage: TokenUsage;
  /** Every rejection, as `[grammar] 'text': reason`. */
  readonly validationFailures: readonly string[];
}

/** The text a thread view can be written as. */
export type ThreadViewFormat = ThreadFormat;

/** What `viewThread` can add. */
export interface ThreadViewOptions {
  /** Also read the model calls of every step. */
  readonly includeMessages?: boolean;
}

/** The model calls one step made. */
export interface ThreadViewStep {
  readonly modelCalls: readonly ThreadModelCall[];
  /** The nodes that ran in the step. */
  readonly nodes: readonly string[];
  readonly step: number;
}
