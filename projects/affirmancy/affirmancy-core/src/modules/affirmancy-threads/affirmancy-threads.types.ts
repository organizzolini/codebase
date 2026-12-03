import type { ThreadKind } from "../research-graph/research-graph.types";
import type {
  modelCallSchema,
  threadStateSchema,
} from "./affirmancy-threads.constants";
import type { ThreadStatus, TokenUsage } from "@codebase/inference";
import type { z } from "zod";

// 🏷️ Types

/** How one grammatical combination went, with every affirmation judged for it. */
export interface ThreadCombination {
  readonly combinationId: string;
  /** The grammar's name, as the prompts name it. */
  readonly name: string;
  /** Absent while the combination is still being written. */
  readonly outcome?: NonNullable<ThreadState["outcomes"]>[number];
  readonly reviews: NonNullable<ThreadState["reviews"]>;
}

/** A text the thread wrote, with its title. */
export interface ThreadDocument {
  readonly text: string;
  readonly title: string;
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

/** A thread as `listThreads` shows it. */
export interface ThreadRow {
  readonly categorySlug: string;
  readonly kind: ThreadKind;
  readonly startedAt: Date;
  readonly status: ThreadStatus;
  readonly stepCount: number;
  readonly subjectSlug: string;
  readonly threadId: string;
  readonly totalTokens: number;
}

/** The final state a viewer reads. */
export type ThreadState = z.infer<typeof threadStateSchema>;

/** A thread read back from its checkpoints. */
export interface ThreadView extends ThreadRow {
  /** Affirmation threads only: each combination that was started. */
  readonly combinations: readonly ThreadCombination[];
  readonly documents: readonly ThreadDocument[];
  /** The failed step's message, when the thread failed. */
  readonly errorMessage?: string;
  readonly sources?: string;
  /** Only when `includeMessages` was asked for. */
  readonly steps?: readonly ThreadViewStep[];
  readonly subjectId: string;
  readonly tokenUsage: TokenUsage;
  /** Every rejection, as `[grammar] 'text': reason`. */
  readonly validationFailures: readonly string[];
}

/** What `viewThread` can add. */
export interface ThreadViewOptions {
  /** Also read the model calls of every step. */
  readonly includeMessages?: boolean;
}

/** The model calls one step made. */
export interface ThreadViewStep {
  readonly modelCalls: readonly ThreadModelCall[];
  readonly step: number;
}
