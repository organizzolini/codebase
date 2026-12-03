import type { PromptMessage } from "../prompt/prompt.types";
import type { InferenceTier, TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** One model call of a run, kept in the graph state: the prompt, the answer, the cost. */
export interface ModelCall {
  /** What the model answered: the text, or the structured answer as JSON. */
  readonly answer: string;
  readonly messages: readonly PromptMessage[];
  /** The step that made the call, such as `analyze_sources` or `validate_grammar`. */
  readonly stage: string;
  readonly tier: InferenceTier;
  readonly usage: TokenUsage;
}
