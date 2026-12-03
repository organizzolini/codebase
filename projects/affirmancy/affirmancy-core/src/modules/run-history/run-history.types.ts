import type { RunKind } from "../research-graph/research-graph.types";
import type { modelCallSchema, runStateSchema } from "./run-history.constants";
import type { ThreadStatus, TokenUsage } from "@codebase/inference";
import type { z } from "zod";

// 🏷️ Types

/** What `listRuns` filters and limits by. */
export interface ListRunsOptions {
  readonly kind?: RunKind;
  /** How many runs at most, newest first. */
  readonly limit: number;
  readonly subjectSlug?: string;
}

/** How one grammatical combination went, with every affirmation judged for it. */
export interface RunCombination {
  readonly combinationId: string;
  /** The grammar's name, as the prompts name it. */
  readonly name: string;
  /** Absent while the combination is still being written. */
  readonly outcome?: NonNullable<RunState["outcomes"]>[number];
  readonly reviews: NonNullable<RunState["reviews"]>;
}

/** A text the run wrote, with its title. */
export interface RunDocument {
  readonly text: string;
  readonly title: string;
}

/** One model call as the state keeps it. */
export type RunModelCall = z.infer<typeof modelCallSchema>;

/** A run as `listRuns` shows it. */
export interface RunRow {
  readonly categorySlug: string;
  readonly kind: RunKind;
  readonly startedAt: Date;
  readonly status: ThreadStatus;
  readonly stepCount: number;
  readonly subjectSlug: string;
  readonly threadId: string;
  readonly totalTokens: number;
}

/** The final state a viewer reads. */
export type RunState = z.infer<typeof runStateSchema>;

/** The model calls one step made. */
export interface RunStep {
  readonly modelCalls: readonly RunModelCall[];
  readonly step: number;
}

/** A run read back from its checkpoints. */
export interface RunView extends RunRow {
  /** Affirmation runs only: each combination that was started. */
  readonly combinations: readonly RunCombination[];
  readonly documents: readonly RunDocument[];
  /** The failed step's message, when the run failed. */
  readonly errorMessage?: string;
  readonly sources?: string;
  /** Only when `includeMessages` was asked for. */
  readonly steps?: readonly RunStep[];
  readonly subjectId: string;
  readonly tokenUsage: TokenUsage;
  /** Every rejection, as `[grammar] 'text': reason`. */
  readonly validationFailures: readonly string[];
}

/** What `viewRun` can add. */
export interface ViewRunOptions {
  /** Also read the model calls of every step. */
  readonly includeMessages?: boolean;
}
