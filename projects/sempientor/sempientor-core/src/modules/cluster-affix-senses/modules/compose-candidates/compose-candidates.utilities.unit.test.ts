import { describe, expect, it } from "vitest";

import {
  adjoin,
  compareForms,
  composeReadings,
  deriveCandidates,
  readingParts,
  stackCandidates,
} from "./compose-candidates.utilities";

import type { ReadingBase, ReadingSense } from "./compose-candidates.types";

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
});
