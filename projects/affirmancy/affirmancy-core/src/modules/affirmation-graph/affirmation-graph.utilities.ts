import { describeGrammar } from "../prompt/prompt.utilities";

import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
  NO_TOKEN_USAGE,
} from "./affirmation-graph.constants";

import type { PromptGrammar } from "../prompt/prompt.types";
import type { AffirmationGraphState } from "./affirmation-graph-node.types";
import type { GrammarCombination } from "./affirmation-graph.types";
import type { GrammaticalCombination } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🌎 Utilities

/**
 * Trims a written affirmation as the Python pipeline did: leading symbols go, and so
 * does trailing punctuation except `!` and `?`.
 */
export function cleanAffirmationText(text: string): string {
  return text
    .replaceAll(/^[^\p{L}\p{N}_\s]+|[^\p{L}\p{N}_\s!?]+$/gu, "")
    .trim();
}

/** The combination the graph is working on; the state holds it at `combinationIndex`. */
export function currentCombination(
  state: AffirmationGraphState,
): GrammarCombination {
  const combination = state.combinations.at(state.combinationIndex);

  if (combination === undefined) {
    throw new Error(
      `There is no combination at position ${state.combinationIndex}`,
    );
  }

  return combination;
}

/** The failure kept when an attempt wrote fewer affirmations than were still wanted. */
export function describeMissingAffirmations(
  grammar: PromptGrammar,
  written: number,
  wanted: number,
): string {
  const name = describeGrammar(grammar).name;

  return written === 0
    ? `[${name}] no affirmations were written`
    : `[${name}] ${written} of ${wanted} wanted affirmations were written`;
}

/** A rejection as the state keeps it: `[grammar] 'text': reason`. */
export function describeValidationFailure(
  grammar: PromptGrammar,
  text: string,
  reason: null | string | undefined,
): string {
  return `[${describeGrammar(grammar).name}] '${text}': ${reason ?? "no reason given"}`;
}

/**
 * Steps a run can take: research, two analyses and the document, then per
 * combination a write and a check on each attempt and one to finish.
 */
export function recursionLimitFor(combinationCount: number): number {
  const stepsPerCombination = 2 * AFFIRMATION_MAXIMUM_ATTEMPTS + 1;

  return 10 + combinationCount * stepsPerCombination;
}

/** The wait after the given number of failed attempts: tenacity's `wait_exponential(min=1, max=10)`. */
export function retryDelayMilliseconds(failedAttempts: number): number {
  return Math.min(
    AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
    AFFIRMATION_MINIMUM_DELAY_MILLISECONDS * 2 ** (failedAttempts - 1),
  );
}

/** Waits for real; the production `AFFIRMATION_RETRY_DELAY`. */
export async function sleep(milliseconds: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

/** Adds up token counts. */
export function sumTokenUsage(usages: readonly TokenUsage[]): TokenUsage {
  return usages.reduce<TokenUsage>(
    (total, usage) => ({
      inputTokens: total.inputTokens + usage.inputTokens,
      outputTokens: total.outputTokens + usage.outputTokens,
      totalTokens: total.totalTokens + usage.totalTokens,
    }),
    NO_TOKEN_USAGE,
  );
}

/** Picks what the prompts read from a combination's row and adds its example sentences. */
export function toGrammarCombination(
  combination: GrammaticalCombination,
  examples: readonly string[],
): GrammarCombination {
  return {
    aspect: combination.aspect,
    deixis: combination.deixis,
    description: combination.description,
    emoji: combination.emoji,
    examples,
    form: combination.form,
    id: combination.id,
    mood: combination.mood,
    number: combination.number,
    person: combination.person,
    polarity: combination.polarity,
    tense: combination.tense,
    voice: combination.voice,
  };
}
