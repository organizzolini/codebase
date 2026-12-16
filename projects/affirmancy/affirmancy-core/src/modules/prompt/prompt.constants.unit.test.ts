import { describe, expect, it } from "vitest";

import {
  affirmationSchema,
  facetAssignmentSchema,
  generatedAffirmationsSchema,
  validationResultSchema,
} from "./prompt.constants";

describe("the prompt schemas", () => {
  describe("affirmationSchema", () => {
    it("accepts text", () => {
      expect(affirmationSchema.parse({ text: "I am free" })).toStrictEqual({
        text: "I am free",
      });
    });

    it("rejects a missing or non-string text", () => {
      expect(affirmationSchema.safeParse({}).success).toBe(false);
      expect(affirmationSchema.safeParse({ text: 3 }).success).toBe(false);
    });
  });

  describe("generatedAffirmationsSchema", () => {
    it("accepts a list of affirmations and leaves other punctuation alone", () => {
      expect(
        generatedAffirmationsSchema.parse({
          affirmations: ["I am free", "Am I not free?", "I am free!"],
        }),
      ).toStrictEqual({
        affirmations: ["I am free", "Am I not free?", "I am free!"],
      });
    });

    it("strips every trailing period, ellipses included, as rstrip does", () => {
      expect(
        generatedAffirmationsSchema.parse({
          affirmations: ["I am free.", "I am free...", "I am. free"],
        }),
      ).toStrictEqual({
        affirmations: ["I am free", "I am free", "I am. free"],
      });
    });

    it("accepts an empty list", () => {
      expect(
        generatedAffirmationsSchema.parse({ affirmations: [] }),
      ).toStrictEqual({ affirmations: [] });
    });

    it("rejects a missing key, a non-list and a non-string item", () => {
      expect(generatedAffirmationsSchema.safeParse({}).success).toBe(false);
      expect(
        generatedAffirmationsSchema.safeParse({ affirmations: "I am free" })
          .success,
      ).toBe(false);
      expect(
        generatedAffirmationsSchema.safeParse({ affirmations: [1] }).success,
      ).toBe(false);
    });
  });

  describe("facetAssignmentSchema", () => {
    it("accepts assignments by number", () => {
      const answer = {
        assignments: [{ facetLabels: [4, 17, 9], grammarLabel: 1 }],
      };

      expect(facetAssignmentSchema.parse(answer)).toStrictEqual(answer);
    });

    it("rejects a label that is not an integer", () => {
      expect(
        facetAssignmentSchema.safeParse({
          assignments: [{ facetLabels: ["a"], grammarLabel: 1 }],
        }).success,
      ).toBe(false);
    });
  });

  describe("validationResultSchema", () => {
    it("accepts a valid verdict with no reason", () => {
      expect(validationResultSchema.parse({ valid: true })).toStrictEqual({
        valid: true,
      });
    });

    it("accepts an invalid verdict with a reason", () => {
      expect(
        validationResultSchema.parse({ reason: "Too generic.", valid: false }),
      ).toStrictEqual({ reason: "Too generic.", valid: false });
    });

    it("accepts a null reason", () => {
      expect(
        validationResultSchema.parse({ reason: null, valid: true }),
      ).toStrictEqual({ reason: null, valid: true });
    });

    it("rejects a missing or non-boolean verdict and a non-string reason", () => {
      expect(validationResultSchema.safeParse({}).success).toBe(false);
      expect(validationResultSchema.safeParse({ valid: "yes" }).success).toBe(
        false,
      );
      expect(
        validationResultSchema.safeParse({ reason: 3, valid: false }).success,
      ).toBe(false);
    });
  });
});
