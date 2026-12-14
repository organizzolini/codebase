import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
} from "./affirmation-graph.constants";
import {
  countFacetUsage,
  reserveRewriteFacets,
} from "./modules/distinctness/distinctness.utilities";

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
  KnownRepeat,
  StoredAffirmation,
} from "./affirmation-graph.types";
import type { ClashGroup } from "./modules/distinctness/distinctness.types";
import type { ClashRewriteInput } from "./modules/grammar-branch/grammar-branch.types";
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

  const cycled = Array.from(
    { length: grammarCount * linesPerGrammar },
    (_line, line) => line % facets.length,
  ).flatMap((position) => facets.slice(position, position + 1));

  return Array.from({ length: grammarCount }, (_grammar, grammar) =>
    cycled.slice(grammar * linesPerGrammar, (grammar + 1) * linesPerGrammar),
  );
}

/**
 * One rewrite input per non-keeper line of each clash group.
 */
export function clashRewriteInputs(
  state: AffirmationGraphState,
): ClashRewriteInput[] {
  const textOf = (id: string): string =>
    state.storedAffirmations.find((line) => line.id === id)?.text ?? "";
  const affirmations = state.storedAffirmations.map(({ id, text }) => ({
    id,
    text,
  }));
  const facetUsage = countFacetUsage(state.storedAffirmations, state.facets);
  const rewrites = state.clashGroups.flatMap((group) =>
    group.memberIds
      .filter((id) => id !== group.keeperId)
      .map((id) => ({ group, id })),
  );
  const assignedFacetNames = reserveRewriteFacets(facetUsage, rewrites.length);

  return rewrites.map(({ group, id }, position) => {
    const replacing = state.storedAffirmations.find((line) => line.id === id);
    const grammar = state.grammars.find(
      ({ id: grammarId }) => grammarId === replacing?.grammarId,
    );

    if (replacing === undefined || grammar === undefined) {
      throw new Error(`There is no stored affirmation with the id ${id}`);
    }

    return {
      affirmations,
      assignedFacetName: assignedFacetNames[position],
      avoid: group.memberIds
        .filter((memberId) => memberId !== id)
        .map((memberId) => textOf(memberId)),
      document: state.document,
      documentAnalysis: state.documentAnalysis,
      facets: state.facets,
      facetUsage,
      grammar,
      replacing,
      subject: state.subject,
    };
  });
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
 * Supersteps a thread takes, with headroom: one check per rewrite round, plus the final check.
 */
export function recursionLimitFor(): number {
  return 16 + 2 * AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS;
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

/** Maps each clashing group to the final texts of its lines, in member order; an id with no stored line is skipped. */
export function toKnownRepeats(
  groups: readonly ClashGroup[],
  storedAffirmations: readonly StoredAffirmation[],
): KnownRepeat[] {
  return groups.map(({ memberIds }) => ({
    texts: memberIds.flatMap((id) => {
      const line = storedAffirmations.find((stored) => stored.id === id);

      return line === undefined ? [] : [line.text];
    }),
  }));
}

/** Pairs the row ids a store returned, in insert order, with their texts, ranks and facet names. */
export function toStoredAffirmations({
  facetNames,
  grammarId,
  ids,
  texts,
}: {
  readonly facetNames: readonly string[];
  readonly grammarId: string;
  readonly ids: readonly string[];
  readonly texts: readonly string[];
}): StoredAffirmation[] {
  return ids.map((id, index) => {
    const text = texts.at(index);

    if (text === undefined) {
      throw new Error(`There is no text for the stored affirmation ${id}`);
    }

    const facetName = facetNames.at(index);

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
