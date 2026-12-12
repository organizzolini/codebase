import type { PromptGrammar } from "../prompt/prompt.types";
import type { ModelCall } from "../research-graph/research-graph-call.types";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** The choices of one thread beyond the subject. */
export interface AffirmationGraphOptions {
  /** Only these grammars; all of them when absent. */
  readonly grammarIds?: readonly string[];
}

/** What `AffirmationGraphService.run` made: the thread id and how each grammar went. */
export interface AffirmationGraphRun {
  /** What the distinctness pass did to the lines. */
  readonly distinctness: DistinctnessReport;
  /** One outcome per grammar, in the order they ran. */
  readonly outcomes: readonly GrammarOutcome[];
  /** The LangGraph thread that holds the whole thread; `thread` reads it. */
  readonly threadId: string;
  /** Every model call of the thread, added up. */
  readonly tokenUsage: TokenUsage;
  /** Each rejected affirmation of the thread, as `[grammar] 'text': reason`. */
  readonly validationFailures: readonly string[];
}

/** One written affirmation as the validators judged it. */
export interface AffirmationReview {
  /** The generation attempt that wrote it, from 1. */
  readonly attempt: number;
  readonly grammar: ReviewVerdict;
  readonly grammarId: string;
  /** True when both validators accepted it; only these are stored. */
  readonly passed: boolean;
  readonly subject: ReviewVerdict;
  readonly text: string;
}

/** One written affirmation's review with the calls it took. */
export interface CandidateReview {
  readonly calls: readonly ModelCall[];
  readonly failures: readonly string[];
  readonly review: AffirmationReview;
  readonly usages: readonly TokenUsage[];
}

/** What the distinctness pass did on a thread. */
export interface DistinctnessReport {
  /** Clashing groups still there after the last round, left as written. */
  readonly knownRepeats: readonly KnownRepeat[];
  /** Lines the rewrites changed, summed over the rounds. */
  readonly rewrittenCount: number;
  /** Distinctness checks run, from 1. */
  readonly rounds: number;
}

/** How one grammar ended. */
export interface GrammarOutcome {
  /** Generation attempts made, from 1 to 6. */
  readonly attempts: number;
  /** True when the last attempt still had a rejection or no affirmation. */
  readonly exhausted: boolean;
  readonly grammarId: string;
  /** Affirmations that passed both validators, across all attempts; these were stored. */
  readonly keptCount: number;
  /** Affirmations a validator rejected, across all attempts. */
  readonly rejectedCount: number;
}

/** A grammar as the prompts read it, with its row id. */
export interface IdentifiedGrammar extends PromptGrammar {
  readonly id: string;
}

/** An outcome tagged with its grammar's position, for ordering. */
export interface IndexedGrammarOutcome extends GrammarOutcome {
  readonly grammarIndex: number;
}

/** A group of lines that still clash, by their final texts. */
export interface KnownRepeat {
  /** The final texts of the group's lines, in line order. */
  readonly texts: readonly string[];
}

/** Waits the given time; injected so tests do not sleep. */
export type RetryDelay = (milliseconds: number) => Promise<void>;

/** A validator's answer as the thread keeps it. */
export interface ReviewVerdict {
  readonly reason: null | string;
  readonly valid: boolean;
}

/** A stored affirmation with its row id, rank and facet. */
export interface StoredAffirmation {
  readonly facetName?: string;
  readonly grammarId: string;
  readonly id: string;
  readonly rank: number;
  readonly text: string;
}

/** What a validator judges an affirmation on. */
export type ValidationCriterion = "grammar" | "subject";

/** A validator's answer, the record of the call and what it cost. */
export interface Verdict {
  readonly call: ModelCall;
  readonly reason: null | string | undefined;
  readonly usage: TokenUsage;
  readonly valid: boolean;
}
