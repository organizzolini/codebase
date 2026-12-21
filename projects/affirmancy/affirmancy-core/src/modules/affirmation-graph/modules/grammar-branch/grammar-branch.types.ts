import type {
  Facet,
  PromptRejectedAffirmation,
  PromptSubject,
  PromptTaggedAffirmation,
} from "../../../prompt/prompt.types";
import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  AffirmationReview,
  IdentifiedGrammar,
  IndexedGrammarOutcome,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type { FacetSwap } from "../facet-turn/facet-turn.types";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** What one rewrite of a clashing affirmation needs. */
export interface ClashRewriteInput {
  /** Every affirmation as it reads when the rewrite starts. */
  readonly affirmations: readonly PromptTaggedAffirmation[];
  /** The facet to write from, given to no other rewrite of the round; none when there are no facets. */
  readonly assignedFacetName: string | undefined;
  /** The other group members' texts, to avoid. */
  readonly avoid: readonly string[];
  readonly document: string;
  readonly documentAnalysis: string;
  readonly facets: readonly Facet[];
  /** How many affirmations each facet has, in facet order. */
  readonly facetUsage: readonly { count: number; facetName: string }[];
  readonly grammar: IdentifiedGrammar;
  /** The affirmation to rewrite; its id, grammar, rank and facet stay with it. */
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

/** A model call's record, usage and the texts to review. */
export interface GeneratedCandidates {
  readonly call: ModelCall;
  readonly candidates: readonly WrittenAffirmation[];
  readonly usage: TokenUsage;
}

/** One attempt's kept affirmations and validator results. */
export interface GrammarBranchAttempt {
  readonly calls: readonly ModelCall[];
  readonly failures: readonly string[];
  readonly passed: readonly WrittenAffirmation[];
  readonly rejected: readonly PromptRejectedAffirmation[];
  readonly reviews: readonly AffirmationReview[];
  readonly usages: readonly TokenUsage[];
}

/** What one grammar's branch needs from the parent thread. */
export interface GrammarBranchInput {
  /** Every affirmation stored when the branch starts. */
  readonly affirmations: readonly PromptTaggedAffirmation[];
  readonly document: string;
  readonly documentAnalysis: string;
  /** The facets this grammar gets, one per affirmation. */
  readonly facets: readonly Facet[];
  readonly grammar: IdentifiedGrammar;
  readonly grammarIndex: number;
  /** Aborts when the run fails, so no new model call starts. */
  readonly signal?: AbortSignal | undefined;
  readonly subject: PromptSubject;
  readonly subjectId: string;
  readonly subjectType: SubjectType;
  /** Trades a stuck facet for a free one; none when there is none. */
  readonly swapFacet: (stuckName: string) => FacetSwap | undefined;
  readonly threadId: string;
}

/** What the graph sends to one grammar's branch. */
export interface GrammarBranchSend extends Omit<
  GrammarBranchInput,
  "affirmations" | "swapFacet"
> {
  /** The facets each grammar was assigned. */
  readonly plan: readonly (readonly Facet[])[];
  /** Every facet of the subject, to swap from. */
  readonly subjectFacets: readonly Facet[];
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

/** How the write loop asks for texts, given what passed. */
export interface WriteLoop {
  /** What the validators need to know about the affirmations. */
  readonly context: Pick<
    GrammarBranchInput,
    "document" | "grammar" | "signal" | "subject"
  >;
  /** Turns a thrown model call into the failure to record; without it a throw propagates. */
  readonly describeFailure?: ((error: unknown) => string) | undefined;
  /** Asks the creative tier for `wanted` texts. */
  readonly generate: (
    kept: readonly WrittenAffirmation[],
    rejected: readonly PromptRejectedAffirmation[],
  ) => Promise<GeneratedCandidates>;
  /** How many more affirmations are wanted; none ends the loop. */
  readonly wanted: (kept: readonly WrittenAffirmation[]) => number;
}

/** Every attempt of a write loop and what passed. */
export interface WriteLoopResult {
  readonly attempts: readonly GrammarBranchAttempt[];
  /** The recorded failure of a call that threw. */
  readonly failure: string | undefined;
  readonly kept: readonly WrittenAffirmation[];
}

/** A written text and the position of its facet. */
export interface WrittenAffirmation {
  readonly facetIndex: number;
  readonly facetName: string;
  readonly text: string;
}
