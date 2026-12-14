import type { Facet, PromptSubject } from "../../../prompt/prompt.types";
import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  AffirmationReview,
  IdentifiedGrammar,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** A group of lines that clash, with the keeper that stays. */
export interface ClashGroup {
  /** The line that stays as written; one of `memberIds`. */
  readonly keeperId: string;
  /** Every line in the group, keeper included, in line order. */
  readonly memberIds: readonly string[];
  /** Why the lines clash, for the record. */
  readonly reason: string;
}

/** One rewrite try: its text if both validators passed it. */
export interface ClashRewriteAttempt {
  readonly calls: readonly ModelCall[];
  /** The facet the rewrite named. */
  readonly facetName: string | undefined;
  readonly failures: readonly string[];
  /** The rewritten text, when both validators accepted it. */
  readonly passedText: string | undefined;
  readonly reviews: readonly AffirmationReview[];
  readonly usages: readonly TokenUsage[];
}

/** What one rewrite of a clashing line needs. */
export interface ClashRewriteInput {
  /** Every current line, by id and text. */
  readonly affirmations: readonly { id: string; text: string }[];
  /** The facet to write from, given to no other rewrite of the round; none when there are no facets. */
  readonly assignedFacetName: string | undefined;
  /** The other group members' texts, to avoid. */
  readonly avoid: readonly string[];
  readonly document: string;
  readonly documentAnalysis: string;
  readonly facets: readonly Facet[];
  /** How many lines each facet has, in facet order. */
  readonly facetUsage: readonly { count: number; facetName: string }[];
  readonly grammar: IdentifiedGrammar;
  /** The line to rewrite; its id, grammar, rank and facet stay with it. */
  readonly replacing: StoredAffirmation;
  /** Aborts when the run fails, so no new model call starts. */
  readonly signal?: AbortSignal | undefined;
  readonly subject: PromptSubject;
}

/** What a rewrite adds to the thread. */
export interface ClashRewriteUpdate {
  readonly modelCalls: readonly ModelCall[];
  readonly reviews: readonly AffirmationReview[];
  readonly rewrittenCount: number;
  readonly storedAffirmations: readonly StoredAffirmation[];
  readonly tokenUsage: TokenUsage;
  readonly validationFailures: readonly string[];
}

/** A line reduced to what clash detection compares. */
export interface LineProfile {
  /** The words that are not stop words or grammar words. */
  readonly contentWords: ReadonlySet<string>;
  readonly id: string;
  /** The lowercase words without punctuation, joined by single spaces. */
  readonly normalizedText: string;
}
