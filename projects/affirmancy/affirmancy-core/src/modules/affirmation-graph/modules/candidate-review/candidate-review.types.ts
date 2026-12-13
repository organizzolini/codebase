import type { PromptSubject } from "../../../prompt/prompt.types";
import type { IdentifiedGrammar } from "../../affirmation-graph.types";

// 🏷️ Types

/** One written affirmation to review, with its attempt and document. */
export interface CandidateReviewRequest {
  readonly attempt: number;
  readonly document: string;
  readonly grammar: IdentifiedGrammar;
  /** Aborts when the run fails, so no new model call starts. */
  readonly signal?: AbortSignal | undefined;
  readonly subject: PromptSubject;
  readonly text: string;
}
