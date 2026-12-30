import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LexemeSections } from "./lexeme-sections";

import type { LexemeResult, LoadLexemeForms } from "../../lexeme-card.types";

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

const PARTS: ReadonlySet<string> = new Set([
  "etymology",
  "inflected-forms",
  "pronunciation",
  "translations",
]);

const loadForms = vi.fn<LoadLexemeForms>().mockResolvedValue([]);

/** The test ids of the sections drawn, in order. */
function drawn(): (string | undefined)[] {
  return [...screen.getByTestId("lexeme-sections").children].map(
    (section) => (section as HTMLElement).dataset["testid"],
  );
}

describe(LexemeSections, () => {
  it("applies its class name", () => {
    render(
      <LexemeSections
        className="lexeme-sections"
        loadForms={loadForms}
        parts={PARTS}
        result={RESULT}
      />,
    );

    expect(screen.getByTestId("lexeme-sections").className).toBe(
      "lexeme-sections",
    );
  });

  it("draws the listed sections in the card's order", () => {
    render(
      <LexemeSections
        loadForms={loadForms}
        parts={PARTS}
        result={RESULT}
      />,
    );

    expect(drawn()).toStrictEqual([
      "lexeme-translations",
      "lexeme-forms",
      "lexeme-pronunciations",
      "lexeme-etymology",
    ]);
  });

  it("draws no section the lexeme has nothing for", () => {
    render(
      <LexemeSections
        loadForms={loadForms}
        parts={PARTS}
        result={{
          ...RESULT,
          etymology: null,
          partOfSpeech: "adverb",
          pronunciations: [],
          translations: [],
        }}
      />,
    );

    expect(drawn()).toStrictEqual([]);
  });
});
