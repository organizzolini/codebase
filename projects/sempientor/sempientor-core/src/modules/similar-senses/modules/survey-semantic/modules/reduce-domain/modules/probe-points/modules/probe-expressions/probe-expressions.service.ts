import { Injectable } from "@nestjs/common";
import { z } from "zod";

import {
  MAXIMUM_POSITION,
  ProbeExpressionError,
} from "../../probe-points.constants";

import type { ProbeOperand, SenseReference } from "../../probe-points.types";

/**
 * Parses the expression that names a point between senses.
 */
@Injectable()
export class ProbeExpressionsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One to three non-empty parts, the third a whole number that fits the `int` column. */
  private isReferenceShape(parts: readonly string[]): boolean {
    return (
      parts.length <= 3 &&
      parts.every(
        (part, index) =>
          part !== "" &&
          (index < 2 ||
            (/^\d+$/.test(part) && Number(part) <= MAXIMUM_POSITION)),
      )
    );
  }

  /** One `[weight*]id` term carrying the sign of the operator before it. */
  private readTerm(token: string, sign: number): ProbeOperand {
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
      weight: sign * this.readWeight(token, token.slice(0, token.indexOf("*"))),
    };
  }

  /** The positive weight written before a `*`. */
  private readWeight(token: string, text: string): number {
    const weight = Number(text);

    if (!Number.isFinite(weight) || weight <= 0) {
      throw new ProbeExpressionError(
        `"${token}" needs a positive weight before the *`,
      );
    }

    return weight;
  }

  // 🌎 Public Methods

  /** Reads `id`, `0.5*id` and `a + b - c` tokens into signed operands. */
  public parseProbeExpression(tokens: readonly string[]): ProbeOperand[] {
    const operands: ProbeOperand[] = [];
    let sign = 1;
    let expectTerm = true;

    for (const token of tokens) {
      if (expectTerm) {
        operands.push(this.readTerm(token, sign));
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
  public parseSenseReference(reference: string): SenseReference {
    if (z.uuid().safeParse(reference).success) {
      return { id: reference };
    }

    const parts = reference.split("#");

    if (!this.isReferenceShape(parts)) {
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
}
