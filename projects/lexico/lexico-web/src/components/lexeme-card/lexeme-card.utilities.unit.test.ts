/* cspell:words operaque */
import { describe, expect, it } from "vitest";

import {
  chooseHeading,
  describeFrequency,
  matchForms,
} from "./lexeme-card.utilities";

import type { LexemeFormRow, LexemeResult } from "./lexeme-card.types";

const nominal = (
  word: string,
  case_: string,
  number = "singular",
): LexemeFormRow => ({
  case: case_,
  id: `${word}-${case_}-${number}`,
  kind: "NominalForm",
  number,
  word,
});
const opus = [
  nominal("opus", "nominative"),
  nominal("opus", "vocative"),
  nominal("opus", "accusative"),
  nominal("opera", "nominative", "plural"),
];
const amo: LexemeFormRow = {
  id: "1",
  kind: "FiniteVerbForm",
  mood: "indicative",
  number: "singular",
  person: "first",
  tense: "present",
  voice: "active",
  word: "amō",
};

describe("matched forms", () => {
  describe(matchForms, () => {
    it("groups the readings of one matched word, in grammar-book order", () => {
      expect(matchForms([amo, ...opus], "amo")).toStrictEqual([
        {
          groups: [["indicative", "active", "present", "singular", "first"]],
          text: "amō",
        },
      ]);
      expect(matchForms(opus, "Opus")).toStrictEqual([
        {
          groups: [
            ["nominative", "singular"],
            ["vocative", "singular"],
            ["accusative", "singular"],
          ],
          text: "opus",
        },
      ]);
    });

    it("matches the host of a word with an enclitic, and each word of a query", () => {
      expect(
        matchForms(opus, "operaque opus", "que").map((m) => m.text),
      ).toStrictEqual(["opus", "opera"]);
      expect(matchForms(opus, "que", "que")).toStrictEqual([]);
    });

    it("finds nothing when no form is spelled like the query", () => {
      expect(matchForms(opus, "work")).toStrictEqual([]);
    });
  });

  describe(describeFrequency, () => {
    it.each([
      [0, "Not in the library"],
      [1, "1 time in the library"],
      [1204, "1,204 times in the library"],
    ])("says %i as %s", (frequency, words) => {
      expect(describeFrequency(frequency)).toBe(words);
    });
  });

  describe(chooseHeading, () => {
    const result = {
      inflection: { conjugation: "first" },
      principalParts: ["amō"],
    } as unknown as LexemeResult;

    it("keeps the chosen parts and leaves out the rest", () => {
      expect(chooseHeading(result, new Set(["inflection"]))).toStrictEqual({
        inflection: { conjugation: "first" },
        principalParts: [],
      });
      expect(chooseHeading(result, new Set(["principal-parts"]))).toStrictEqual(
        { inflection: null, principalParts: ["amō"] },
      );
    });
  });
});
