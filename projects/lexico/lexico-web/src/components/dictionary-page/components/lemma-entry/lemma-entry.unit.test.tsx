import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LemmaEntry } from "./lemma-entry";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";

const RESULT: LexemeResult = {
  id: "rosa",
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "noun",
  principalParts: ["rosa", "rosae"],
  pronunciations: [],
  translations: ["rose"],
};

describe(LemmaEntry, () => {
  it("applies its class name", () => {
    render(
      <LemmaEntry
        className="lemma-entry"
        columns={[]}
        result={RESULT}
      />,
    );

    expect(screen.getByTestId("lemma-entry").className).toBe("lemma-entry");
  });

  it("draws no translations section for a lemma without any", () => {
    render(
      <LemmaEntry
        columns={["translations"]}
        result={{ ...RESULT, translations: [] }}
      />,
    );

    expect(screen.queryByText("Translations")).toBeNull();
  });

  it("gives a card only the selected parts", () => {
    render(
      <LemmaEntry
        columns={["translations"]}
        result={RESULT}
      />,
    );

    expect(screen.getByText("rose")).toBeDefined();
    expect(screen.queryByText("rosa, rosae")).toBeNull();
  });
});
