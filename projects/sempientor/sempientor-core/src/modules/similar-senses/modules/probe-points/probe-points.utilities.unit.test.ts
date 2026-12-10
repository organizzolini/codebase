import { describe, expect, it } from "vitest";

import { ProbeExpressionError } from "./probe-points.constants";
import {
  combineOperands,
  parseProbeExpression,
} from "./probe-points.utilities";

describe("probe points utilities", () => {
  describe(combineOperands, () => {
    it("scales the sum of the unit vectors to unit length", () => {
      const point = combineOperands([
        { vector: [3, 0], weight: 1 },
        { vector: [0, 5], weight: 1 },
      ]);

      expect(point?.[0]).toBeCloseTo(Math.SQRT1_2, 12);
      expect(point?.[1]).toBeCloseTo(Math.SQRT1_2, 12);
    });

    it("weighs unit vectors, not raw ones, so length does not decide", () => {
      const point = combineOperands([
        { vector: [100, 0], weight: 1 },
        { vector: [0, 1], weight: -1 },
      ]);

      expect(point?.[0]).toBeCloseTo(Math.SQRT1_2, 12);
      expect(point?.[1]).toBeCloseTo(-Math.SQRT1_2, 12);
    });

    it("is null when the operands cancel", () => {
      expect(
        combineOperands([
          { vector: [2, 0], weight: 1 },
          { vector: [4, 0], weight: -1 },
        ]),
      ).toBeNull();
    });

    it("is null when there is nothing to combine", () => {
      expect(combineOperands([])).toBeNull();
    });

    it("is null when an operand is itself the zero vector", () => {
      expect(
        combineOperands([
          { vector: [1, 0], weight: 1 },
          { vector: [0, 0], weight: 1 },
        ]),
      ).toBeNull();
    });
  });

  describe(parseProbeExpression, () => {
    it("reads a lone sense as itself", () => {
      expect(parseProbeExpression(["a"])).toStrictEqual([
        { senseId: "a", weight: 1 },
      ]);
    });

    it("reads signs and weights", () => {
      expect(
        parseProbeExpression(["a", "-", "0.5*b", "+", "2*c"]),
      ).toStrictEqual([
        { senseId: "a", weight: 1 },
        { senseId: "b", weight: -0.5 },
        { senseId: "c", weight: 2 },
      ]);
    });

    it.each([
      [[], "empty"],
      [["a", "+"], "operator"],
      [["a", "b"], "before"],
      [["+", "a"], "not"],
      [["-", "a"], "not"],
      [["a", "+", "x*y*z"], "not"],
      [["a", "+", "-1*b"], "positive"],
      [["a", "+", "nope*b"], "positive"],
      [["a", "+", "2*"], "not"],
    ])("rejects %j", (tokens, fragment) => {
      expect(() => parseProbeExpression(tokens)).toThrow(ProbeExpressionError);
      expect(() => parseProbeExpression(tokens)).toThrow(fragment);
    });
  });
});
