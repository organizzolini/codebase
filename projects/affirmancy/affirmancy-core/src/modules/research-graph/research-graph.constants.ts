import { Annotation } from "@langchain/langgraph";

import type { PromptSubject } from "../prompt/prompt.types";
import type { ModelCall } from "./research-graph-call.types";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🔐 Private Constants

// 🔑 Public Constants

/** The node that researches the subject, as the Python pipeline named it. */
export const SEARCH_SOURCES_NODE = "search_sources";

/** Application name stamped on every thread's metadata. */
export const THREAD_APPLICATION = "affirmancy";

/** A graph failed after its thread started; `threadId` finds it with `thread`, and the original error is the cause. */
export class ThreadFailedError extends Error {
  constructor(
    readonly threadId: string,
    cause: unknown,
  ) {
    super(cause instanceof Error ? cause.message : String(cause), { cause });
    this.name = "ThreadFailedError";
  }
}

/** The kind of thread the affirmation graph saves, stamped on its metadata. */
export const THREAD_KIND = "affirmations";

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
  /** The subject, with the name of its type. */
  subject: Annotation<PromptSubject>(),
  /** The subject's row id, which the stored affirmations carry. */
  subjectId: Annotation<string>(),
  /** The subject's type, which names the table its row is in. */
  subjectType: Annotation<SubjectType>(),
  /** The thread id, which the stored affirmations carry. */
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
