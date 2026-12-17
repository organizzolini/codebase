import { z } from "zod";

import {
  CANCELLATION_RATIO,
  GLOSS_START_LENGTH,
  MAXIMUM_POSITION,
  ProbeExpressionError,
  ZERO_LENGTH,
} from "./probe-points.constants";

import type {
  ProbeOperand,
  ReferenceCandidate,
  SenseReference,
} from "./probe-points.types";

// 🌎 Public Functions

/** The weighted sum of the operands' unit vectors, scaled to unit length. */
export function combineOperands(
  terms: readonly { vector: readonly number[]; weight: number }[],
): null | number[] {
  const sum: number[] = [];
  let total = 0;

  for (const { vector, weight } of terms) {
    const unit = normalize(vector);

    if (unit === null) {
      return null;
    }

    total += Math.abs(weight);

    for (const [dimension, value] of unit.entries()) {
      sum[dimension] = (sum[dimension] ?? 0) + weight * value;
    }
  }

  return Math.hypot(...sum) < CANCELLATION_RATIO * total
    ? null
    : normalize(sum);
}

/** A candidate sense as `lemma#pos#position`, its etymology, gloss start and id. */
export function describeCandidate(candidate: ReferenceCandidate): string {
  const etymology =
    candidate.etymologyNumber > 0
      ? ` (etymology ${candidate.etymologyNumber})`
      : "";

  return `  ${candidate.lemma}#${candidate.partOfSpeech}#${candidate.position}${etymology}: ${candidate.gloss.slice(0, GLOSS_START_LENGTH)} [${candidate.id}]`;
}

/** Reads `id`, `0.5*id` and `a + b - c` tokens into signed operands. */
export function parseProbeExpression(
  tokens: readonly string[],
): ProbeOperand[] {
  const operands: ProbeOperand[] = [];
  let sign = 1;
  let expectTerm = true;

  for (const token of tokens) {
    if (expectTerm) {
      operands.push(readTerm(token, sign));
      expectTerm = false;
    } else if (token === "+" || token === "-") {
      sign = token === "-" ? -1 : 1;
      expectTerm = true;
    } else {
      throw new ProbeExpressionError(`expected + or - before "${token}"`);
    }
  }

  if (expectTerm) {
    throw new ProbeExpressionError(
      operands.length === 0 ? "it is empty" : "it ends with an operator",
    );
  }

  return operands;
}

/** Reads a sense id, or `lemma`, `lemma#pos` or `lemma#pos#position`. */
export function parseSenseReference(reference: string): SenseReference {
  if (z.uuid().safeParse(reference).success) {
    return { id: reference };
  }

  const parts = reference.split("#");

  if (!isReferenceShape(parts)) {
    throw new ProbeExpressionError(
      `"${reference}" is not an id or lemma[#pos][#position]`,
    );
  }

  const [, partOfSpeech, position] = parts;

  return {
    lemma: String(parts[0]),
    partOfSpeech: partOfSpeech ?? null,
    position: position === undefined ? null : Number(position),
  };
}

// 🔏 Private Functions

/** One to three non-empty parts, the third a whole number that fits the `int` column. */
function isReferenceShape(parts: readonly string[]): boolean {
  return (
    parts.length <= 3 &&
    parts.every(
      (part, index) =>
        part !== "" &&
        (index < 2 || (/^\d+$/.test(part) && Number(part) <= MAXIMUM_POSITION)),
    )
  );
}

/** The vector scaled to unit length, or null when it has none. */
function normalize(vector: readonly number[]): null | number[] {
  const length = Math.hypot(...vector);

  if (length < ZERO_LENGTH) {
    return null;
  }

  return vector.map((value) => value / length);
}

/** One `[weight*]id` term carrying the sign of the operator before it. */
function readTerm(token: string, sign: number): ProbeOperand {
  const stars = token.split("*").length - 1;
  const senseId = token.slice(token.lastIndexOf("*") + 1);

  if (stars > 1 || senseId === "" || token === "+" || token === "-") {
    throw new ProbeExpressionError(`"${token}" is not [weight*]id`);
  }

  if (stars === 0) {
    return { sense: senseId, weight: sign };
  }

  return {
    sense: senseId,
    weight: sign * readWeight(token, token.slice(0, token.indexOf("*"))),
  };
}

/** The positive weight written before a `*`. */
function readWeight(token: string, text: string): number {
  const weight = Number(text);

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new ProbeExpressionError(
      `"${token}" needs a positive weight before the *`,
    );
  }

  return weight;
}
