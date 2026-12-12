import { EmbeddingWidthError } from "./embed-senses.constants";

import type { PendingSense } from "./embed-senses.types";

// 🌎 Public Functions

/** Throws unless every vector fits `width`, so nothing half-fitting is stored. */
export function assertVectorWidth(
  vectors: readonly (readonly number[])[],
  width: number,
): void {
  for (const vector of vectors) {
    if (vector.length !== width) {
      throw new EmbeddingWidthError(vector.length);
    }
  }
}

/** The text a sense is embedded from: `word (part of speech): gloss`. */
export function senseDocument({
  gloss,
  lemma,
  partOfSpeech,
}: Pick<PendingSense, "gloss" | "lemma" | "partOfSpeech">): string {
  return `${lemma} (${partOfSpeech}): ${gloss}`;
}

/** A vector as the text Postgres reads into a `halfvec`. */
export function vectorLiteral(vector: readonly number[]): string {
  return `[${vector.join(",")}]`;
}

// 🔏 Private Functions
