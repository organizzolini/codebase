import { describe, expect, it } from "vitest";

import { ProbeExpressionError } from "./probe-points.constants";
import {
  combineOperands,
  describeCandidate,
  parseProbeExpression,
  parseSenseReference,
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

    it("is null when the operands nearly cancel, within half precision", () => {
      expect(
        combineOperands([
          { vector: [1, 0], weight: 1 },
          { vector: [1, 0.0002], weight: -1 },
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
        { sense: "a", weight: 1 },
      ]);
    });

    it("reads signs and weights", () => {
      expect(
        parseProbeExpression(["a", "-", "0.5*b", "+", "2*c"]),
      ).toStrictEqual([
        { sense: "a", weight: 1 },
        { sense: "b", weight: -0.5 },
        { sense: "c", weight: 2 },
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

  describe(parseSenseReference, () => {
    it("reads an id as itself", () => {
      const id = "00000000-0000-4000-8000-000000000001";

      expect(parseSenseReference(id)).toStrictEqual({ id });
    });

    it.each([
      ["king", { lemma: "king", partOfSpeech: null, position: null }],
      ["king#noun", { lemma: "king", partOfSpeech: "noun", position: null }],
      ["king#noun#2", { lemma: "king", partOfSpeech: "noun", position: 2 }],
      [
        "king#noun#2147483647",
        { lemma: "king", partOfSpeech: "noun", position: 2_147_483_647 },
      ],
    ])("reads %s", (reference, expected) => {
      expect(parseSenseReference(reference)).toStrictEqual(expected);
    });

    it.each([
      "#noun",
      "king#",
      "king#noun#x",
      "king#noun#-1",
      "a#b#0#c",
      "king#noun#2147483648",
      "king#noun#99999999999",
    ])("rejects %s", (reference) => {
      expect(() => parseSenseReference(reference)).toThrow(
        ProbeExpressionError,
      );
    });
  });

  describe(describeCandidate, () => {
    const candidate = {
      etymologyNumber: 0,
      gloss: "x".repeat(80),
      id: "id",
      lemma: "king",
      partOfSpeech: "noun",
      position: 1,
    };

    it("quotes the qualifier, the start of the gloss and the id", () => {
      expect(describeCandidate(candidate)).toBe(
        `  king#noun#1: ${"x".repeat(60)} [id]`,
      );
    });

    it("names a numbered etymology", () => {
      expect(describeCandidate({ ...candidate, etymologyNumber: 2 })).toContain(
        "king#noun#1 (etymology 2):",
      );
    });
  });
});
