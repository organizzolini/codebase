import { describe, expect, it } from "vitest";

import {
  adjoin,
  compareForms,
  deriveCandidates,
  stackCandidates,
} from "./compose-candidates.utilities";

describe("compose candidates utilities", () => {
  describe(compareForms, () => {
    it("orders forms by code point and ties equal ones", () => {
      expect(compareForms("kind", "kind")).toBe(0);
      expect(compareForms("kind", "kinder")).toBe(-1);
      expect(compareForms("kinder", "kind")).toBe(1);
    });
  });

  describe(adjoin, () => {
    it("puts a prefix before the base unchanged", () => {
      expect(adjoin("kind", "un", "prefix")).toBe("unkind");
      expect(adjoin("ease", "dis", "prefix")).toBe("disease");
    });

    it("concatenates a suffix to the base", () => {
      expect(adjoin("sing", "er", "suffix")).toBe("singer");
      expect(adjoin("kind", "ness", "suffix")).toBe("kindness");
    });

    it("drops a silent e before a vowel-initial suffix", () => {
      expect(adjoin("describe", "al", "suffix")).toBe("describal");
      expect(adjoin("make", "ing", "suffix")).toBe("making");
    });

    it("keeps the e before a consonant, after a vowel, or in a short base", () => {
      expect(adjoin("love", "ly", "suffix")).toBe("lovely");
      expect(adjoin("agree", "able", "suffix")).toBe("agreeable");
      expect(adjoin("be", "ing", "suffix")).toBe("being");
    });

    it("turns a y after a consonant into i unless the suffix starts with i", () => {
      expect(adjoin("happy", "er", "suffix")).toBe("happier");
      expect(adjoin("carry", "ing", "suffix")).toBe("carrying");
      expect(adjoin("play", "er", "suffix")).toBe("player");
    });
  });

  describe(deriveCandidates, () => {
    const profile = {
      form: "er",
      kind: "suffix",
      morphemeId: "affix",
      position: 0,
      produces: ["noun"],
      selects: ["verb"],
      senseId: "sense",
      weight: 1,
    };

    it("lists the base then the affix for a suffix, with the sense on the affix", () => {
      expect(
        deriveCandidates(profile, [{ form: "sing", morphemeId: "base" }]),
      ).toStrictEqual([
        {
          form: "singer",
          parts: [
            { morphemeId: "base", position: 0, senseId: null },
            { morphemeId: "affix", position: 1, senseId: "sense" },
          ],
          produces: ["noun"],
        },
      ]);
    });

    it("lists the affix then the base for a prefix", () => {
      const [first] = deriveCandidates(
        { ...profile, form: "un", kind: "prefix" },
        [{ form: "kind", morphemeId: "base" }],
      );

      expect(first?.form).toBe("unkind");
      expect(first?.parts.map(({ morphemeId }) => morphemeId)).toStrictEqual([
        "affix",
        "base",
      ]);
    });

    it("refuses an affix kind that does not attach by concatenation", () => {
      expect(() =>
        deriveCandidates({ ...profile, kind: "infix" }, [
          { form: "kind", morphemeId: "base" },
        ]),
      ).toThrow("Unsupported affix kind: infix");
    });

    it("keeps the first base when two bases spell one form", () => {
      const derived = deriveCandidates(profile, [
        { form: "sing", morphemeId: "first" },
        { form: "sing", morphemeId: "second" },
      ]);

      expect(derived).toHaveLength(1);
      expect(derived[0]?.parts[0]?.morphemeId).toBe("first");
    });
  });

  describe(stackCandidates, () => {
    const suffix = {
      form: "er",
      kind: "suffix",
      morphemeId: "er-id",
      position: 0,
      produces: ["noun"],
      selects: ["adj"],
      senseId: "er-sense",
      weight: 1,
    };
    const unkind = {
      form: "unkind",
      parts: [
        { morphemeId: "un-id", position: 0, senseId: "un-sense" },
        { morphemeId: "kind-id", position: 1, senseId: null },
      ],
      produces: ["adj"],
    };

    it("adds a suffix after the last part and takes its part of speech", () => {
      expect(stackCandidates(suffix, [unkind])).toStrictEqual([
        {
          form: "unkinder",
          parts: [
            ...unkind.parts,
            { morphemeId: "er-id", position: 2, senseId: "er-sense" },
          ],
          produces: ["noun"],
        },
      ]);
    });

    it("adds a prefix before the first part and moves the rest along", () => {
      const [stacked] = stackCandidates(
        { ...suffix, form: "re", kind: "prefix", morphemeId: "re-id" },
        [unkind],
      );

      expect(stacked?.form).toBe("reunkind");
      expect(
        stacked?.parts.map(({ morphemeId, position }) => [
          morphemeId,
          position,
        ]),
      ).toStrictEqual([
        ["re-id", 0],
        ["un-id", 1],
        ["kind-id", 2],
      ]);
    });

    it("keeps the first of two bases that spell one form", () => {
      expect(
        stackCandidates(suffix, [unkind, { ...unkind, produces: ["verb"] }]),
      ).toHaveLength(1);
    });
  });
});
