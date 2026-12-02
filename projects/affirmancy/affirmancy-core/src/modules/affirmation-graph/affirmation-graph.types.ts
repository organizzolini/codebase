import type { PromptGrammar } from "../prompt/prompt.types";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** The choices of one run beyond the subject. */
export interface AffirmationGraphOptions {
  /** Only these grammatical combinations; all of them when absent. */
  readonly combinationIds?: readonly string[];
}

/** What `AffirmationGraphService.run` made: the stored run and how each combination went. */
export interface AffirmationGraphRun {
  /** One outcome per combination, in the order they ran. */
  readonly outcomes: readonly CombinationOutcome[];
  readonly runId: string;
  /** Every model call of the run, added up. */
  readonly tokenUsage: TokenUsage;
  /** Each rejected affirmation of the run, as `[grammar] 'text': reason`. */
  readonly validationFailures: readonly string[];
}

/** How one grammatical combination ended. */
export interface CombinationOutcome {
  /** Generation attempts made, from 1 to 6. */
  readonly attempts: number;
  readonly combinationId: string;
  /** True when the last attempt still had a rejection or no affirmation. */
  readonly exhausted: boolean;
  /** Affirmations that passed both validators, across all attempts. */
  readonly keptCount: number;
  /** Affirmations a validator rejected, across all attempts. */
  readonly rejectedCount: number;
}

/** An affirmation the creative model wrote and the run stored, awaiting its verdicts. */
export interface GeneratedAffirmation {
  readonly id: string;
  readonly text: string;
}

/** A grammatical combination as the prompts read it, with its row id. */
export interface GrammarCombination extends PromptGrammar {
  readonly id: string;
}

/** Waits the given time; the graph's backoff, injected so tests do not sleep. */
export type RetryDelay = (milliseconds: number) => Promise<void>;

/** A validator's answer and what the call cost. */
export interface Verdict {
  readonly reason: null | string | undefined;
  readonly usage: TokenUsage;
  readonly valid: boolean;
}
