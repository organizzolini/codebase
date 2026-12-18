import { describe, expect, it } from "vitest";

import {
  adjoin,
  compareForms,
  composeReadings,
  deriveCandidates,
  describeParts,
  escapeMarkdown,
  groupDescriptions,
  readingParts,
  stackCandidates,
} from "./compose-readings.utilities";

import type {
  PartRow,
  ReadingBase,
  ReadingSense,
} from "../../compose-coinages.types";

const SENSE: ReadingSense = {
  form: "er",
  kind: "suffix",
  morphemeId: "er-id",
  position: 0,
  selects: ["verb"],
  senseId: "er-sense",
};
const SING: ReadingBase = {
  form: "sing",
  morphemeId: "sing-id",
  partsOfSpeech: ["noun", "verb"],
};
const KIND: ReadingBase = {
  form: "kind",
  morphemeId: "kind-id",
  partsOfSpeech: ["adj"],
};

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

  describe(composeReadings, () => {
    it("flags a base whose any part of speech the sense selects, and keeps the rest", () => {
      const { readings } = composeReadings(SENSE, [KIND, SING], 10);

      expect(
        readings.map(({ form, matches }) => [form, matches]),
      ).toStrictEqual([
        ["singer", true],
        ["kinder", false],
      ]);
    });

    it("keeps the bases that fit when the limit cuts the rest", () => {
      const { readings, truncated } = composeReadings(SENSE, [KIND, SING], 1);

      expect(readings.map(({ form }) => form)).toStrictEqual(["singer"]);
      expect(truncated).toBe(true);
    });

    it("flags a letter three times in a row and joins the parts key", () => {
      const [reading] = composeReadings(
        { ...SENSE, form: "less", selects: [] },
        [{ form: "mill", morphemeId: "mill-id", partsOfSpeech: ["noun"] }],
        1,
      ).readings;

      expect(reading?.form).toBe("millless");
      expect(reading?.breaksSpelling).toBe(true);
      expect(reading?.partsKey).toBe("mill-id:|er-id:er-sense");
    });
  });

  describe(readingParts, () => {
    it("puts a prefix before the root, the root with no sense", () => {
      expect(
        readingParts({ base: KIND, sense: { ...SENSE, kind: "prefix" } }),
      ).toStrictEqual([
        { morphemeId: "er-id", senseId: "er-sense" },
        { morphemeId: "kind-id", senseId: null },
      ]);
    });
  });

  describe(describeParts, () => {
    it("writes affixes with their hyphens and joins a root's glosses and an affix's definition", () => {
      expect.hasAssertions();

      const part = (overrides: Partial<PartRow>): PartRow => ({
        coinageId: "a",
        definition: null,
        form: "x",
        glosses: [],
        kind: "root",
        ...overrides,
      });

      expect(
        describeParts([
          part({ definition: "not", form: "un", kind: "prefix" }),
          part({ form: "fair", glosses: ["just", "light-skinned"] }),
          part({ definition: "one who", form: "er", kind: "suffix" }),
        ]),
      ).toBe("un- (not) + fair (just; light-skinned) + -er (one who)");
    });

    it("leaves a part with no definition and no gloss as its label", () => {
      expect.hasAssertions();

      const bare = (kind: PartRow["kind"], form: string): PartRow => ({
        coinageId: "a",
        definition: null,
        form,
        glosses: [],
        kind,
      });

      expect(
        describeParts([
          bare("circumfix", "en"),
          bare("infix", "ma"),
          bare("interfix", "o"),
          bare("root", "zz"),
        ]),
      ).toBe("en-… + -ma- + -o- + zz");
    });
  });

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

  describe(groupDescriptions, () => {
    it("describes each coinage from its own parts, in the order given", () => {
      expect.hasAssertions();

      const rows: PartRow[] = [
        {
          coinageId: "b",
          definition: null,
          form: "kind",
          glosses: [],
          kind: "root",
        },
        {
          coinageId: "a",
          definition: null,
          form: "fair",
          glosses: [],
          kind: "root",
        },
      ];

      expect(
        groupDescriptions(
          [
            { form: "unfair", id: "a" },
            { form: "unkind", id: "b" },
          ],
          rows,
        ),
      ).toStrictEqual([
        {
          coinageId: "a",
          description: "fair",
          form: "unfair",
          rootForms: ["fair"],
        },
        {
          coinageId: "b",
          description: "kind",
          form: "unkind",
          rootForms: ["kind"],
        },
      ]);
    });
  });
});
