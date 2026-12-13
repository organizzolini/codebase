import {
  MATCH_THRESHOLD,
  MIN_TOKEN_LENGTH,
  STOP_WORDS,
} from "./diff-affix-senses.constants";

import type {
  InducedSense,
  SenseMatch,
  SenseMatching,
} from "./diff-affix-senses.types";

// 🌎 Public Functions

/** The share of all the content words of two texts that both have. */
export function agreement(first: string, second: string): number {
  const left = contentWords(first);
  const right = contentWords(second);
  const shared = [...left].filter((word) => right.has(word)).length;
  const total = new Set([...left, ...right]).size;

  return total === 0 ? 0 : shared / total;
}

/**
 * Pairs induced definitions with dictionary glosses, strongest agreement first,
 * each used once; pairs under the threshold stay unmatched on both sides.
 */
export function matchSenses(
  induced: readonly InducedSense[],
  glosses: readonly string[],
): SenseMatching {
  const usedInduced = new Set<InducedSense>();
  const usedGlosses = new Set<number>();
  const matches: SenseMatch[] = [];

  for (const { gloss, glossIndex, score, sense } of rankedPairs(
    induced,
    glosses,
  )) {
    if (usedInduced.has(sense) || usedGlosses.has(glossIndex)) {
      continue;
    }

    usedInduced.add(sense);
    usedGlosses.add(glossIndex);
    matches.push({
      dictionaryGloss: gloss,
      inducedDefinition: sense.definition,
      inducedPosition: sense.position,
      score,
    });
  }

  return {
    matches,
    unmatchedDictionary: glosses.filter(
      (_gloss, index) => !usedGlosses.has(index),
    ),
    unmatchedInduced: induced.filter((sense) => !usedInduced.has(sense)),
  };
}

// 🔏 Private Functions

/** The distinct content words of a text, lowercased. */
function contentWords(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];

  return new Set(
    words.filter(
      (word) => word.length >= MIN_TOKEN_LENGTH && !STOP_WORDS.has(word),
    ),
  );
}

/** Every pair that agrees enough, strongest first, ties to the earlier sense and gloss. */
function rankedPairs(
  induced: readonly InducedSense[],
  glosses: readonly string[],
): {
  gloss: string;
  glossIndex: number;
  score: number;
  sense: InducedSense;
}[] {
  return induced
    .flatMap((sense, inducedIndex) =>
      glosses.map((gloss, glossIndex) => ({
        gloss,
        glossIndex,
        inducedIndex,
        score: agreement(sense.definition, gloss),
        sense,
      })),
    )
    .filter(({ score }) => score >= MATCH_THRESHOLD)
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        a.inducedIndex - b.inducedIndex ||
        a.glossIndex - b.glossIndex,
    );
}
