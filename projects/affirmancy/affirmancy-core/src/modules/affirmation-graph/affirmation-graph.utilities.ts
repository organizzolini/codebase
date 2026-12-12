import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
} from "./affirmation-graph.constants";

import type {
  Facet,
  PromptGrammar,
  PromptGrammarValue,
} from "../prompt/prompt.types";
import type { AffirmationGraphState } from "./affirmation-graph-node.types";
import type {
  GrammarOutcome,
  IdentifiedGrammar,
  IndexedGrammarOutcome,
  StoredAffirmation,
} from "./affirmation-graph.types";
import type { Grammar } from "@codebase/affirmancy-db";
import type { TokenUsage } from "@codebase/inference";

// 🌎 Public Functions

/** Hands facets to grammars round-robin: line `i` gets facet `i % facets.length`. */
export function assignFacets(
  facets: readonly Facet[],
  grammarCount: number,
  linesPerGrammar: number,
): Facet[][] {
  if (facets.length === 0) {
    throw new Error("There are no facets to assign");
  }

  return Array.from({ length: grammarCount }, (_grammar, grammar) =>
    Array.from({ length: linesPerGrammar }, (_line, line) => {
      const facet = facets[(grammar * linesPerGrammar + line) % facets.length];

      if (facet === undefined) {
        throw new Error("There are no facets to assign");
      }

      return facet;
    }),
  );
}

/**
 * Trims a written affirmation as the Python pipeline did: leading symbols go, and so
 * does trailing punctuation except `!` and `?`.
 */
export function cleanAffirmationText(text: string): string {
  return text
    .replaceAll(/^[^\p{L}\p{N}_\s]+|[^\p{L}\p{N}_\s!?]+$/gu, "")
    .trim();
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

/** The facets one grammar gets, from `grammarFacets` at its position. */
export function facetsOfGrammar(
  state: AffirmationGraphState,
  grammarIndex: number,
): readonly Facet[] {
  const facets = state.grammarFacets.at(grammarIndex);

  if (facets === undefined) {
    throw new Error(`There are no facets at position ${grammarIndex}`);
  }

  return facets;
}

/** Lists outcomes in grammar order, whichever branch finished first, without their positions. */
export function outcomesInGrammarOrder(
  outcomes: readonly IndexedGrammarOutcome[],
): GrammarOutcome[] {
  return outcomes
    .toSorted((first, second) => first.grammarIndex - second.grammarIndex)
    .map(({ attempts, exhausted, grammarId, keptCount, rejectedCount }) => ({
      attempts,
      exhausted,
      grammarId,
      keptCount,
      rejectedCount,
    }));
}

/**
 * Supersteps a thread takes: research, the three analyses, planning, one
 * fan-out that runs every grammar, and the distinctness check, with headroom above that.
 */
export function recursionLimitFor(): number {
  return 16;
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

/** Pairs the row ids a store returned, in insert order, with their texts, ranks and facets. */
export function toStoredAffirmations({
  facets,
  grammarId,
  ids,
  texts,
}: {
  readonly facets: readonly Facet[];
  readonly grammarId: string;
  readonly ids: readonly string[];
  readonly texts: readonly string[];
}): StoredAffirmation[] {
  return ids.map((id, index) => {
    const text = texts.at(index);

    if (text === undefined) {
      throw new Error(`There is no text for the stored affirmation ${id}`);
    }

    const facetName = facets.at(index)?.name;

    return {
      grammarId,
      id,
      rank: index + 1,
      text,
      ...(facetName === undefined ? {} : { facetName }),
    };
  });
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
