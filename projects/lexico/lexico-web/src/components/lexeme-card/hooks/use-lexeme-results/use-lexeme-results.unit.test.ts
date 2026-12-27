import { renderHook } from "@testing-library/react";
/* cspell:words operaque */
import { afterEach, describe, expect, it, vi } from "vitest";

import { useLexemeResults } from "./use-lexeme-results";

import type { LexemeFormRow } from "../../lexeme-card.types";

const { matchForms, toLexemeForms } = renderHook(() => useLexemeResults())
  .result.current;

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

describe(useLexemeResults, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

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

  describe(toLexemeForms, () => {
    it("puts a form's grammar beside its kind", () => {
      expect(
        toLexemeForms({
          wordForms: {
            edges: [
              {
                node: {
                  form: { __typename: "NominalForm", case: "genitive" },
                  id: "form-1",
                  word: "rosae",
                },
              },
            ],
          },
        }),
      ).toStrictEqual([
        { case: "genitive", id: "form-1", kind: "NominalForm", word: "rosae" },
      ]);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLexemeResults());

    expect(result.current).toStrictEqual({
      describeMatch: expect.any(Function) as unknown,
      matchForms: expect.any(Function) as unknown,
      toLexemeForms: expect.any(Function) as unknown,
      toLexemeResult: expect.any(Function) as unknown,
    });
  });
});
