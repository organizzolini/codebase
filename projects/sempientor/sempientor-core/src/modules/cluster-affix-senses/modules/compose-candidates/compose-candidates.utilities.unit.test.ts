import { describe, expect, it } from "vitest";

import { adjoin, deriveCandidates } from "./compose-candidates.utilities";

describe("compose candidates utilities", () => {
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
      ).toThrow("Only a prefix or a suffix composes, not a infix");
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
});
