import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
} from "./affirmation-graph.constants";

import type { PromptGrammar, PromptGrammarValue } from "../prompt/prompt.types";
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
 * Steps a run can take: research, analyses, document, then write, check and
 * finish per combination.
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
    aspect: toGrammarValue(combination.aspect),
    deixis: toGrammarValue(combination.deixis),
    description: combination.description,
    emoji: combination.emoji,
    examples,
    form: toGrammarValue(combination.form),
    id: combination.id,
    mood: toGrammarValue(combination.mood),
    number: toGrammarValue(combination.number),
    person: toGrammarValue(combination.person),
    polarity: toGrammarValue(combination.polarity),
    tense: toGrammarValue(combination.tense),
    voice: toGrammarValue(combination.voice),
  };
}

/** Keeps the name and rule of an axis value, so the saved state holds no row. */
function toGrammarValue(
  value: null | PromptGrammarValue | undefined,
): null | PromptGrammarValue | undefined {
  return value === null || value === undefined
    ? value
    : { description: value.description, name: value.name };
}
