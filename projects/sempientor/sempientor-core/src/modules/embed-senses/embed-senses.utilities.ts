import type { PendingSense } from "./embed-senses.types";

// 🌎 Public Functions

/** The text a sense is embedded from: `word (part of speech): gloss`. */
export function senseDocument({
  gloss,
  lemma,
  partOfSpeech,
}: Pick<PendingSense, "gloss" | "lemma" | "partOfSpeech">): string {
  return `${lemma} (${partOfSpeech}): ${gloss}`;
}

// 🔏 Private Functions
