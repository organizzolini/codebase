import { ProbeExpressionError, ZERO_LENGTH } from "./probe-points.constants";

import type { ProbeOperand } from "./probe-points.types";

// 🌎 Public Functions

/** The weighted sum of the operands' unit vectors, scaled to unit length. */
export function combineOperands(
  terms: readonly { vector: readonly number[]; weight: number }[],
): null | number[] {
  const sum: number[] = [];

  for (const { vector, weight } of terms) {
    const unit = normalize(vector);

    if (unit === null) {
      return null;
    }

    for (const [dimension, value] of unit.entries()) {
      sum[dimension] = (sum[dimension] ?? 0) + weight * value;
    }
  }

  return normalize(sum);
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

// 🔏 Private Functions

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
    return { senseId, weight: sign };
  }

  return {
    senseId,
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
