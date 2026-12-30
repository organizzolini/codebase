import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLemmaCells } from "./use-lemma-cells";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { UseLemmaCellsResult } from "./use-lemma-cells.types";

const RESULT: LexemeResult = {
  frequency: 1234,
  id: "rosa",
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "noun",
  principalParts: [],
  pronunciations: [],
  translations: ["rose", "rose bush"],
};

/** What the hook gives for the slugs selected, and those with a header. */
function over(columns: string[], headed: string[]): UseLemmaCellsResult {
  const headers = ["lemma", ...headed].map((slug) => ({ name: slug, slug }));

  return renderHook(() => useLemmaCells({ columns, headers })).result.current;
}

describe(useLemmaCells, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLemmaCells({ columns: [], headers: [] }),
    );

    expect(result.current).toStrictEqual({
      hasTranslationsCell: false,
      toCells: expect.any(Function) as unknown,
      toLine: expect.any(Function) as unknown,
    });
  });

  it("gives a cell for each header, its translations empty while open", () => {
    const slugs = ["frequency", "translations"];
    const { hasTranslationsCell, toCells, toLine } = over(slugs, slugs);

    expect(hasTranslationsCell).toBe(true);
    expect(toCells(RESULT, false)).toStrictEqual([
      { slug: "frequency", text: "1,234" },
      { slug: "translations", text: "rose; rose bush" },
    ]);
    expect(toCells(RESULT, true)).toStrictEqual([
      { slug: "frequency", text: "1,234" },
      { slug: "translations", text: "" },
    ]);
    expect(toLine(RESULT, false)).toBeUndefined();
  });

  it("gives translations without a header a line, until the row is open", () => {
    const { toCells, toLine } = over(["translations"], []);

    expect(toCells(RESULT, false)).toStrictEqual([]);
    expect(toLine(RESULT, false)).toBe("rose; rose bush");
    expect(toLine(RESULT, true)).toBe("");
  });

  it("gives no line to translations that are not selected", () => {
    expect(over(["etymology"], []).toLine(RESULT, false)).toBeUndefined();
  });
});
