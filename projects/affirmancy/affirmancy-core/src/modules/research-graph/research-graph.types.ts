import type { RESEARCH_STATE } from "./research-graph.constants";
import type { LanguageModelCallStage } from "@codebase/affirmancy-db";
import type {
  inferenceEnvironmentSchema,
  InferenceTier,
  TokenUsage,
} from "@codebase/inference";
import type { z } from "zod";

// 🏷️ Types

/** One model call of a run, as a node reports it. */
export interface RecordCallInput {
  readonly runId: string;
  readonly stage: LanguageModelCallStage;
  readonly tier: InferenceTier;
  readonly usage: TokenUsage;
}

/** The slice of `ConfigService` the graph reads: which model answered. */
export interface ResearchGraphConfiguration {
  getOrThrow: (key: keyof z.infer<typeof inferenceEnvironmentSchema>) => string;
}

/** The state a node reads. */
export type ResearchState = typeof RESEARCH_STATE.State;

/** What a node returns to merge into the state. */
export type ResearchUpdate = typeof RESEARCH_STATE.Update;
