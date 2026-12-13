import type { Facet, PromptSubject } from "../../../prompt/prompt.types";
import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  AffirmationReview,
  IdentifiedGrammar,
  IndexedGrammarOutcome,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** One attempt's kept lines and validator results. */
export interface GrammarBranchAttempt {
  readonly calls: readonly ModelCall[];
  readonly failures: readonly string[];
  readonly passed: readonly WrittenAffirmation[];
  readonly rejectedCount: number;
  readonly reviews: readonly AffirmationReview[];
  readonly usages: readonly TokenUsage[];
}

/** What one grammar's branch needs from the parent thread. */
export interface GrammarBranchInput {
  readonly document: string;
  readonly documentAnalysis: string;
  /** The facets this grammar gets, one per line. */
  readonly facets: readonly Facet[];
  readonly grammar: IdentifiedGrammar;
  readonly grammarIndex: number;
  /** Aborts when the run fails, so no new model call starts. */
  readonly signal?: AbortSignal | undefined;
  readonly subject: PromptSubject;
  readonly subjectId: string;
  readonly subjectType: SubjectType;
  readonly threadId: string;
}

/** What a finished branch adds to the parent thread's state. */
export interface GrammarBranchUpdate {
  readonly modelCalls: readonly ModelCall[];
  readonly outcomes: readonly IndexedGrammarOutcome[];
  readonly reviews: readonly AffirmationReview[];
  readonly storedAffirmations: readonly StoredAffirmation[];
  readonly tokenUsage: TokenUsage;
  readonly validationFailures: readonly string[];
}

/** A facet still to write for, with its position. */
export interface PendingFacet {
  readonly facet: Facet;
  readonly index: number;
}

/** A written text and the position of its facet. */
export interface WrittenAffirmation {
  readonly facetIndex: number;
  readonly facetName: string;
  readonly text: string;
}
