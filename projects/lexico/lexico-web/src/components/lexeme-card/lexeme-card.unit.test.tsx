import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LexemeCard } from "./lexeme-card";

import type {
  LexemePart,
  LexemeResult,
  LoadLexemeForms,
} from "./lexeme-card.types";

const result: LexemeResult = {
  etymology: "From Proto-Italic.",
  id: "1",
  inflection: { conjugation: "first" },
  lemma: "amo",
  match: { kind: "exact-lemma" },
  matchedForms: [
    {
      groups: [["indicative", "active", "present", "singular", "first"]],
      text: "amo",
    },
  ],
  partOfSpeech: "verb",
  principalParts: ["amō", "amāre"],
  pronunciations: [{ phonetic: "[ˈa.moː]", variant: "classical" }],
  source: "LEMMA_EXACT",
  translations: ["to love", "to like"],
};

const loadForms = vi.fn<LoadLexemeForms>().mockResolvedValue([]);

/** Finds what each part puts on the card, or null when it is left out. */
const PARTS: Record<LexemePart, () => HTMLElement | null> = {
  etymology: () => screen.queryByTestId("lexeme-etymology"),
  frequency: () => screen.queryByText("1,204 times in the library"),
  "inflected-forms": () => screen.queryByTestId("lexeme-forms"),
  inflection: () => screen.queryByText(/first conjugation/u),
  "principal-parts": () => screen.queryByText("amō, amāre"),
  pronunciation: () => screen.queryByTestId("lexeme-pronunciations"),
  translations: () => screen.queryByTestId("lexeme-translations"),
};

describe(LexemeCard, () => {
  it("applies its class name", () => {
    render(
      <LexemeCard
        className="lexeme-card"
        loadForms={loadForms}
        result={result}
      />,
    );

    expect(screen.getByTestId("lexeme-card").className).toBe("lexeme-card");
  });

  it("shows each section the entry has data for", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        result={result}
      />,
    );

    expect(screen.getByText("amō, amāre")).toBeDefined();
    expect(screen.getByText("to love")).toBeDefined();
    expect(screen.getByText("Translations")).toBeDefined();
    expect(screen.getByText("conjugation")).toBeDefined();
    expect(screen.getByText("Pronunciation")).toBeDefined();
    expect(screen.getByText("Etymology")).toBeDefined();
  });

  it("orders its sections principal parts, translations, forms, pronunciation, etymology", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        result={result}
      />,
    );

    const sections = [
      "lexeme-header",
      "lexeme-translations",
      "lexeme-forms",
      "lexeme-pronunciations",
      "lexeme-etymology",
    ].map((testId) => screen.getByTestId(testId));

    const followsPrevious = sections
      .slice(1)
      .map((section, index) =>
        Boolean(
          (sections[index]?.compareDocumentPosition(section) ?? 0) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      );

    expect(followsPrevious).toStrictEqual([true, true, true, true]);
  });

  it("says how the search matched the lexeme", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        result={{
          ...result,
          match: { distance: 1, kind: "fuzzy" },
        }}
      />,
    );

    expect(screen.getByLabelText("Fuzzy match")).toBeDefined();
    expect(screen.getByLabelText("Latin match")).toBeDefined();
  });

  it("shows the matched form with its tags, and nothing when no form matched", () => {
    const { rerender } = render(
      <LexemeCard
        loadForms={loadForms}
        result={result}
      />,
    );

    expect(screen.getByText("IND")).toBeDefined();
    expect(screen.getByText("1ST")).toBeDefined();

    rerender(
      <LexemeCard
        loadForms={loadForms}
        result={{ ...result, matchedForms: [] }}
      />,
    );

    expect(screen.queryByTestId("lexeme-matched-forms")).toBeNull();
  });

  it("leaves out the sections an entry has no data for", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        result={{ ...result, etymology: null, pronunciations: [] }}
      />,
    );

    expect(screen.queryByTestId("lexeme-etymology")).toBeNull();
    expect(screen.queryByTestId("lexeme-pronunciations")).toBeNull();
  });

  it("shows every part but the frequency when none are chosen", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        result={{ ...result, frequency: 1204 }}
      />,
    );

    const shown = Object.entries(PARTS)
      .filter(([, find]) => find() !== null)
      .map(([part]) => part);

    expect(shown).toStrictEqual(
      Object.keys(PARTS).filter((part) => part !== "frequency"),
    );
  });

  it.each(Object.keys(PARTS) as LexemePart[])(
    "shows only the %s when it alone is chosen",
    (chosen) => {
      render(
        <LexemeCard
          loadForms={loadForms}
          parts={new Set([chosen])}
          result={{ ...result, frequency: 1204 }}
        />,
      );

      const shown = Object.entries(PARTS)
        .filter(([, find]) => find() !== null)
        .map(([part]) => part);

      expect(shown).toStrictEqual([chosen]);
    },
  );

  it("shows only the lemma and part of speech when no part is chosen", () => {
    render(
      <LexemeCard
        loadForms={loadForms}
        parts={new Set()}
        result={{ ...result, frequency: 1204, matchedForms: [] }}
      />,
    );

    expect(screen.getByText("amo")).toBeDefined();
    expect(screen.getByText("verb")).toBeDefined();
    expect(Object.values(PARTS).map((find) => find())).toStrictEqual(
      Object.values(PARTS).map(() => null),
    );
  });

  it("shows no match label for a lexeme no search matched", () => {
    const { match: _match, ...unmatched } = result;

    render(
      <LexemeCard
        loadForms={loadForms}
        result={unmatched}
      />,
    );

    expect(screen.queryByTestId("lexeme-match")).toBeNull();
  });

  it.each([
    [0, "Not in the library"],
    [1, "1 time in the library"],
    [1204, "1,204 times in the library"],
  ])("says a chosen frequency of %i as %s", (frequency, words) => {
    render(
      <LexemeCard
        loadForms={loadForms}
        parts={new Set(["frequency"])}
        result={{ ...result, frequency }}
      />,
    );

    expect(screen.getByText(words)).toBeDefined();
  });
});
