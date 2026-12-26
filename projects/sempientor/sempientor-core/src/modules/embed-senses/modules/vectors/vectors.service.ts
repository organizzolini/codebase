import { Injectable } from "@nestjs/common";

import { EmbeddingWidthError } from "../../embed-senses.constants";

import type { PendingSense } from "../../embed-senses.types";

/**
 * Writes a sense as the text to embed, and its vector as a checked literal.
 */
@Injectable()
export class VectorsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Throws unless every vector fits `width`, so nothing half-fitting is stored. */
  public assertVectorWidth(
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
  public senseDocument({
    gloss,
    lemma,
    partOfSpeech,
  }: Pick<PendingSense, "gloss" | "lemma" | "partOfSpeech">): string {
    return `${lemma} (${partOfSpeech}): ${gloss}`;
  }

  /** A vector as the text Postgres reads into a `halfvec`. */
  public vectorLiteral(vector: readonly number[]): string {
    return `[${vector.join(",")}]`;
  }
}
