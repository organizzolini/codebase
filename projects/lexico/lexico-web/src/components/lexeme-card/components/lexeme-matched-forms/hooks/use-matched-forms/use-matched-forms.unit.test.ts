import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLexemeResults } from "../../../../hooks/use-lexeme-results/use-lexeme-results";

import { useMatchedForms } from "./use-matched-forms";

import type { LexemeFormRow } from "../../../../lexeme-card.types";

const { matchForms } = renderHook(() => useLexemeResults()).result.current;

const { collapseMatches } = renderHook(() => useMatchedForms()).result.current;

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

describe(useMatchedForms, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMatchedForms());

    expect(result.current).toStrictEqual({
      collapseMatches: expect.any(Function) as unknown,
    });
  });

  describe(collapseMatches, () => {
    const matches = matchForms(opus, "opus opera");

    it("keeps every reading under the maximum", () => {
      expect(collapseMatches(matches, 9)).toStrictEqual({
        hidden: [],
        shown: matches,
      });
    });

    it("names the readings left out", () => {
      const { hidden, shown } = collapseMatches(matches, 3);

      expect(shown.map((match) => match.groups.length)).toStrictEqual([3]);
      expect(hidden).toStrictEqual(["opera nominative plural"]);
    });
  });
});
