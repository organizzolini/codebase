import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLexemeSections } from "./use-lexeme-sections";

import type { LexemeResult } from "../../../../lexeme-card.types";

const RESULT: LexemeResult = {
  etymology: "From the Greek.",
  id: "rosa",
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "noun",
  principalParts: ["rosa", "rosae"],
  pronunciations: [{ phonetic: "[ˈrɔ.sa]", variant: "classical" }],
  translations: ["rose"],
};

const SECTIONS = [
  "translations",
  "inflected-forms",
  "pronunciation",
  "etymology",
];

/** The sections listed for a result with the selected parts. */
function listed(
  overrides: Partial<LexemeResult> = {},
  parts: readonly string[] = SECTIONS,
): string[] {
  const { result } = renderHook(() => useLexemeSections());

  return result.current.listSections(
    { ...RESULT, ...overrides },
    new Set(parts),
  );
}

describe(useLexemeSections, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLexemeSections());

    expect(result.current).toStrictEqual({
      listSections: expect.any(Function) as unknown,
    });
  });

  it("lists every section in the card's order, whatever order the parts are in", () => {
    const reversed = [
      "etymology",
      "pronunciation",
      "inflected-forms",
      "translations",
    ];

    expect(listed({}, reversed)).toStrictEqual(SECTIONS);
  });

  it.each(SECTIONS)("leaves out the %s when it is not selected", (part) => {
    const others = SECTIONS.filter((section) => section !== part);

    expect(listed({}, others)).toStrictEqual(others);
  });

  it.each([
    ["translations", "no translations", { translations: [] }],
    ["inflected-forms", "an adverb", { partOfSpeech: "adverb" }],
    ["pronunciation", "no pronunciations", { pronunciations: [] }],
    ["etymology", "a null etymology", { etymology: null }],
    ["etymology", "an empty etymology", { etymology: "" }],
  ])("leaves out the %s for %s", (part, _reason, overrides) => {
    expect(listed(overrides)).toStrictEqual(
      SECTIONS.filter((section) => section !== part),
    );
  });

  it("lists nothing for principal parts, inflection, and no translations", () => {
    expect(
      listed({ translations: [] }, [
        "principal-parts",
        "inflection",
        "translations",
      ]),
    ).toStrictEqual([]);
  });
});
