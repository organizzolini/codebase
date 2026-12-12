import type { PromptSubject } from "../../../prompt/prompt.types";
import type { IdentifiedGrammar } from "../../affirmation-graph.types";

// 🏷️ Types

/** One written affirmation to review, with its attempt and document. */
export interface CandidateReviewRequest {
  readonly attempt: number;
  readonly document: string;
  readonly grammar: IdentifiedGrammar;
  readonly subject: PromptSubject;
  readonly text: string;
}
