import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  AFFIRMATION_MAXIMUM_ATTEMPTS,
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
  AFFIRMATIONS_PER_GRAMMAR,
} from "./affirmation-graph.constants";

import type { PromptGrammar, PromptGrammarValue } from "../prompt/prompt.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "./affirmation-graph-node.types";
import type {
  CandidateReview,
  IdentifiedGrammar,
  JudgedCandidate,
} from "./affirmation-graph.types";
import type { Grammar } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🌎 Public Functions

/**
 * Trims a written affirmation as the Python pipeline did: leading symbols go, and so
 * does trailing punctuation except `!` and `?`.
 */
export function cleanAffirmationText(text: string): string {
  return text
    .replaceAll(/^[^\p{L}\p{N}_\s]+|[^\p{L}\p{N}_\s!?]+$/gu, "")
    .trim();
}

/** The grammar the graph is working on; the state holds it at `grammarIndex`. */
export function currentGrammar(
  state: AffirmationGraphState,
): IdentifiedGrammar {
  const grammar = state.grammars.at(state.grammarIndex);

  if (grammar === undefined) {
    throw new Error(`There is no grammar at position ${state.grammarIndex}`);
  }

  return grammar;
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
 * Steps a thread can take: research, analyses, document, then write, check and
 * finish per grammar.
 */
export function recursionLimitFor(grammarCount: number): number {
  const stepsPerGrammar = 2 * AFFIRMATION_MAXIMUM_ATTEMPTS + 1;

  return 10 + grammarCount * stepsPerGrammar;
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

/** What the grammar's attempt came to: the kept texts, the rejections and the cost. */
export function summarizeReviews(
  state: AffirmationGraphState,
  grammar: IdentifiedGrammar,
  candidates: readonly CandidateReview[],
): AffirmationGraphUpdate {
  const kept = candidates
    .filter(({ review }) => review.passed)
    .map(({ review }) => review.text);
  const keptTexts = [...state.keptTexts, ...kept];
  const wanted = AFFIRMATIONS_PER_GRAMMAR - state.keptTexts.length;
  const failures = candidates.flatMap((candidate) => candidate.failures);

  return {
    attemptPassed: keptTexts.length >= AFFIRMATIONS_PER_GRAMMAR,
    keptTexts,
    modelCalls: candidates.flatMap((candidate) => candidate.calls),
    rejectedCount: state.rejectedCount + state.candidates.length - kept.length,
    reviews: candidates.map((candidate) => candidate.review),
    tokenUsage: sumTokenUsage(
      candidates.flatMap((candidate) => candidate.usages),
    ),
    validationFailures:
      state.candidates.length < wanted
        ? [
            ...failures,
            describeMissingAffirmations(
              grammar,
              state.candidates.length,
              wanted,
            ),
          ]
        : failures,
  };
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

/** One written affirmation's review, from the verdicts of both validators. */
export function toCandidateReview({
  attempt,
  grammar,
  grammarVerdict,
  subjectVerdict,
  text,
}: JudgedCandidate): CandidateReview {
  const verdicts = [grammarVerdict, subjectVerdict];

  return {
    calls: verdicts.map((verdict) => verdict.call),
    failures: verdicts
      .filter((verdict) => !verdict.valid)
      .map((verdict) =>
        describeValidationFailure(grammar, text, verdict.reason),
      ),
    review: {
      attempt,
      grammar: {
        reason: grammarVerdict.reason ?? null,
        valid: grammarVerdict.valid,
      },
      grammarId: grammar.id,
      passed: grammarVerdict.valid && subjectVerdict.valid,
      subject: {
        reason: subjectVerdict.reason ?? null,
        valid: subjectVerdict.valid,
      },
      text,
    },
    usages: verdicts.map((verdict) => verdict.usage),
  };
}

/** Picks what the prompts read from a grammar's row and adds its example sentences. */
export function toIdentifiedGrammar(
  grammar: Grammar,
  examples: readonly string[],
): IdentifiedGrammar {
  return {
    aspect: toGrammarValue(grammar.aspect),
    deixis: toGrammarValue(grammar.deixis),
    emoji: grammar.emoji,
    examples,
    form: toGrammarValue(grammar.form),
    id: grammar.id,
    mood: toGrammarValue(grammar.mood),
    name: grammar.name,
    note: grammar.note,
    number: toGrammarValue(grammar.number),
    person: toGrammarValue(grammar.person),
    polarity: toGrammarValue(grammar.polarity),
    tense: toGrammarValue(grammar.tense),
    voice: toGrammarValue(grammar.voice),
  };
}

// 🔏 Private Functions

/** Keeps the name and rule of an axis value, so the saved state holds no row. */
function toGrammarValue(
  value: null | PromptGrammarValue | undefined,
): null | PromptGrammarValue | undefined {
  return value === null || value === undefined
    ? value
    : { name: value.name, note: value.note };
}
