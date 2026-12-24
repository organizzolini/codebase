import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LemmaEntry } from "./lemma-entry";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

const RESULT: LexemeResult = {
  id: "rosa",
  lemma: "rosa",
  matchedForms: [],
  partOfSpeech: "properNoun",
  principalParts: ["rosa", "rosae"],
  pronunciations: [],
  translations: ["rose"],
};

/** Cells need a table row. */
function RowWrapper(properties: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <table>
      <tbody>
        <tr>{properties.children}</tr>
      </tbody>
    </table>
  );
}

describe(LemmaEntry, () => {
  it("applies its class name", () => {
    render(
      <LemmaEntry
        className="lemma-entry"
        columns={[]}
        layout="list"
        result={RESULT}
      />,
    );

    expect(screen.getByTestId("lemma-entry").className).toBe("lemma-entry");
  });

  it("draws the lemma as a row header, then a cell for each column", () => {
    render(
      <LemmaEntry
        columns={["translations", "principal-parts"]}
        layout="table"
        result={RESULT}
      />,
      { wrapper: RowWrapper },
    );

    expect(screen.getByRole("rowheader").textContent).toContain("proper noun");
    expect(screen.getAllByRole("cell")).toHaveLength(2);
    expect(screen.getByRole("cell", { name: "rosa, rosae" })).toBeDefined();
  });

  it("draws no translations section for a lemma without any", () => {
    render(
      <LemmaEntry
        columns={["translations"]}
        layout="list"
        result={{ ...RESULT, translations: [] }}
      />,
    );

    expect(screen.queryByText("Translations")).toBeNull();
  });

  it("gives a card only the selected parts", () => {
    render(
      <LemmaEntry
        columns={["translations"]}
        layout="list"
        result={RESULT}
      />,
    );

    expect(screen.getByText("rose")).toBeDefined();
    expect(screen.queryByText("rosa, rosae")).toBeNull();
  });
});
