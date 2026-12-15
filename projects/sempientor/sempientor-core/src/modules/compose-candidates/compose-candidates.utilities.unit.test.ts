import { describe, expect, it } from "vitest";

import {
  adjoin,
  compareForms,
  deriveCandidates,
  escapeMarkdown,
  stackCandidates,
} from "./compose-candidates.utilities";

describe("compose candidates utilities", () => {
  describe(escapeMarkdown, () => {
    it("puts the text on one line", () => {
      expect(escapeMarkdown("  one\n\n two\t three ")).toBe("one two three");
    });

    it.each([
      ["*bold* and _italic_", String.raw`\*bold\* and \_italic\_`],
      ["`code` [link](x) <b>", String.raw`\`code\` \[link\](x) \<b\>`],
      [String.raw`a | b ~ c & d \ e`, String.raw`a \| b \~ c \& d \\ e`],
      ["![x](y)", String.raw`!\[x\](y)`],
      ["http://example.com", String.raw`http:\//example.com`],
    ])("escapes the characters of %j", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it.each([
      ["# heading", String.raw`\# heading`],
      ["## heading", String.raw`\## heading`],
      ["- item", String.raw`\- item`],
      ["+ item", String.raw`\+ item`],
      ["> quoted", String.raw`\> quoted`],
      ["1. item", String.raw`1\. item`],
      ["12) item", String.raw`12\) item`],
    ])("keeps %j from opening a block", (text, escaped) => {
      expect(escapeMarkdown(text)).toBe(escaped);
    });

    it("leaves a mid-line marker and plain punctuation alone", () => {
      expect(escapeMarkdown("a - b, c. 2 d # e")).toBe("a - b, c. 2 d # e");
    });
  });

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
      affixId: "affix",
      form: "er",
      kind: "suffix",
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
            { affixId: null, position: 0, rootId: "base", senseId: null },
            {
              affixId: "affix",
              position: 1,
              rootId: null,
              senseId: "sense",
            },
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
      expect(
        first?.parts.map(({ affixId, rootId }) => affixId ?? rootId),
      ).toStrictEqual(["affix", "base"]);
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
      expect(derived[0]?.parts[0]?.rootId).toBe("first");
    });
  });

  describe(stackCandidates, () => {
    const suffix = {
      affixId: "er-id",
      form: "er",
      kind: "suffix",
      position: 0,
      produces: ["noun"],
      selects: ["adj"],
      senseId: "er-sense",
      weight: 1,
    };
    const unkind = {
      form: "unkind",
      parts: [
        {
          affixId: "un-id",
          position: 0,
          rootId: null,
          senseId: "un-sense",
        },
        { affixId: null, position: 1, rootId: "kind-id", senseId: null },
      ],
      produces: ["adj"],
    };

    it("adds a suffix after the last part and takes its part of speech", () => {
      expect(stackCandidates(suffix, [unkind])).toStrictEqual([
        {
          form: "unkinder",
          parts: [
            ...unkind.parts,
            {
              affixId: "er-id",
              position: 2,
              rootId: null,
              senseId: "er-sense",
            },
          ],
          produces: ["noun"],
        },
      ]);
    });

    it("adds a prefix before the first part and moves the rest along", () => {
      const [stacked] = stackCandidates(
        { ...suffix, affixId: "re-id", form: "re", kind: "prefix" },
        [unkind],
      );

      expect(stacked?.form).toBe("reunkind");
      expect(
        stacked?.parts.map(({ affixId, position, rootId }) => [
          affixId ?? rootId,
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
