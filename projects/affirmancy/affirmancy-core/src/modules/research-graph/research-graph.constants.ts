import { Annotation } from "@langchain/langgraph";

import type { PromptSubject } from "../prompt/prompt.types";
import type { ModelCall } from "./research-graph-call.types";
import type { TokenUsage } from "@codebase/inference";

// ♟️ Constants

/** The node that researches the subject, as the Python pipeline named it. */
export const SEARCH_SOURCES_NODE = "search_sources";

/** What every run's metadata names as the application, to tell its threads from another application's. */
export const RUN_APPLICATION = "affirmancy";

/** A run failed after its thread started; `threadId` finds it with `view-run`, and the original error is the cause. */
export class RunFailedError extends Error {
  constructor(
    readonly threadId: string,
    cause: unknown,
  ) {
    super(cause instanceof Error ? cause.message : String(cause), { cause });
    this.name = "RunFailedError";
  }
}

/** The three kinds of run, one per graph. */
export const RUN_KINDS = ["affirmations", "reference", "semantic"] as const;

/** Token counts before any call. */
export const NO_TOKEN_USAGE: TokenUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
};

/** State every graph that starts with research shares. */
export const RESEARCH_STATE = Annotation.Root({
  /** Every model call so far: what was asked, what came back, what it cost. */
  modelCalls: Annotation<readonly ModelCall[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  /** The search the research ran, from the subject's prompt. */
  query: Annotation<string>(),
  /** The researched pages rendered for the prompts' `sources` input. */
  sources: Annotation<string>(),
  /** The subject, with its category name. */
  subject: Annotation<PromptSubject>(),
  /** The subject's row id, which the stored affirmations carry. */
  subjectId: Annotation<string>(),
  /** The run's thread id, which the stored affirmations carry. */
  threadId: Annotation<string>(),
  /** Every model call so far, added up. */
  tokenUsage: Annotation<TokenUsage>({
    default: () => NO_TOKEN_USAGE,
    reducer: (current, update) => ({
      inputTokens: current.inputTokens + update.inputTokens,
      outputTokens: current.outputTokens + update.outputTokens,
      totalTokens: current.totalTokens + update.totalTokens,
    }),
  }),
});
