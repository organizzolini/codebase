import { createHash } from "node:crypto";

import {
  DIGEST_WORD_BYTES,
  DIGEST_WORD_RANGE,
  DIGEST_WORDS,
} from "./deterministic-model.constants";

// 🌎 Public Functions

/** A unit-length vector of `dimensions` numbers fixed by the text's hash. */
export function hashVector(text: string, dimensions: number): number[] {
  const raw: number[] = [];

  for (let counter = 0; raw.length < dimensions; counter += 1) {
    raw.push(...digestNumbers(text, counter));
  }

  const values = raw.slice(0, dimensions);
  const length = Math.hypot(...values);

  return values.map((value) => value / length);
}

// 🔏 Private Functions

/** The numbers in [-1, 1) that one digest of the text and a counter yields. */
function digestNumbers(text: string, counter: number): number[] {
  const digest = createHash("sha256").update(`${counter}:${text}`).digest();

  return Array.from(
    { length: DIGEST_WORDS },
    (_, word) =>
      (digest.readUInt32BE(word * DIGEST_WORD_BYTES) / DIGEST_WORD_RANGE) * 2 -
      1,
  );
}
