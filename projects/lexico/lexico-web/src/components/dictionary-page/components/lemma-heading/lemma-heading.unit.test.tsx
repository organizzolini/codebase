/* cspell:words rosae */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LemmaHeading } from "./lemma-heading";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";

const RESULT: LexemeResult = {
  id: "rosa",
  inflection: { declension: "first", gender: "feminine" },
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "noun",
  principalParts: ["rosa", "rosae"],
  pronunciations: [],
  translations: ["rose", "rose garden"],
};

/** The heading's text. */
function heading(): string {
  return screen.getByTestId("lemma-heading").textContent;
}

describe(LemmaHeading, () => {
  it("applies its class name", () => {
    render(
      <LemmaHeading
        className="lemma-heading"
        columns={[]}
        result={RESULT}
      />,
    );

    expect(screen.getByTestId("lemma-heading").className).toBe("lemma-heading");
  });

  it.each([
    [
      ["principal-parts", "inflection"],
      "rosa, rosae noun, first declension, feminine",
    ],
    [["inflection"], "rosa noun, first declension, feminine"],
    [["principal-parts"], "rosa, rosae noun"],
    [["translations"], "rosa noun"],
  ])("says what %j selects", (columns, text) => {
    render(
      <LemmaHeading
        columns={columns}
        result={RESULT}
      />,
    );

    expect(heading()).toBe(text);
  });

  it("says the lemma when it has no principal parts", () => {
    render(
      <LemmaHeading
        columns={["principal-parts"]}
        result={{ ...RESULT, partOfSpeech: "properNoun", principalParts: [] }}
      />,
    );

    expect(heading()).toBe("rosa proper noun");
  });

  it("puts the translations it is given on a line below", () => {
    render(
      <LemmaHeading
        columns={[]}
        result={RESULT}
        translations="rose; rose garden"
      />,
    );

    expect(screen.getByText("rose; rose garden").tagName).toBe("DIV");
  });
});
