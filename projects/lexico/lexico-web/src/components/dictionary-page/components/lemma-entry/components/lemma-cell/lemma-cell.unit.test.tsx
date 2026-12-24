import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LemmaCell } from "./lemma-cell";

import type { LexemeResult } from "../../../../../lexeme-card/lexeme-card.types";

const RESULT: LexemeResult = {
  etymology: "from the Greek",
  frequency: 0,
  id: "rosa",
  inflection: { declension: "first", gender: "feminine" },
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "noun",
  principalParts: [],
  pronunciations: [],
  translations: [],
};

/** The text drawn for a column. */
function drawn(column: string): null | string {
  const { unmount } = render(
    <LemmaCell
      column={column}
      result={RESULT}
    />,
  );
  const text = screen.getByTestId("lemma-cell").textContent;

  unmount();

  return text;
}

describe(LemmaCell, () => {
  it("applies its class name", () => {
    render(
      <LemmaCell
        className="lemma-cell"
        column="etymology"
        result={RESULT}
      />,
    );

    expect(screen.getByTestId("lemma-cell").className).toBe("lemma-cell");
  });

  it.each([
    ["etymology", "from the Greek"],
    ["frequency", "0"],
    ["inflection", "first declension, feminine"],
    ["principal-parts", ""],
    ["translations", ""],
  ])("says %s as the card does", (column, text) => {
    expect(drawn(column)).toBe(text);
  });

  it("keeps translations wide enough to read on a phone", () => {
    render(
      <LemmaCell
        column="translations"
        result={{ ...RESULT, translations: ["rose"] }}
      />,
    );

    expect(screen.getByText("rose").closest(".min-w-48")).not.toBeNull();
  });
});
