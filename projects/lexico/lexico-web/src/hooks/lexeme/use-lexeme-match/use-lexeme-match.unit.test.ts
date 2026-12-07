import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLexemeMatch } from "./use-lexeme-match";

const { describeExtent } = renderHook(() => useLexemeMatch()).result.current;

describe(useLexemeMatch, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLexemeMatch());

    expect(result.current).toStrictEqual({
      describeExtent: expect.any(Function) as unknown,
    });
  });

  it("counts the edits of a fuzzy match", () => {
    expect(describeExtent({ distance: 1, kind: "fuzzy" })).toBe(
      " (1 edit away)",
    );
    expect(describeExtent({ distance: 2, kind: "fuzzy" })).toBe(
      " (2 edits away)",
    );
  });

  it("counts the extra letters of a prefix match", () => {
    expect(describeExtent({ extraLetters: 1, kind: "prefix" })).toBe(
      " (+1 letter)",
    );
    expect(describeExtent({ extraLetters: 3, kind: "prefix" })).toBe(
      " (+3 letters)",
    );
  });

  it("says nothing of an exact match", () => {
    expect(describeExtent({ extraLetters: 0, kind: "prefix" })).toBe("");
    expect(describeExtent({ kind: "contains" })).toBe("");
  });
});
