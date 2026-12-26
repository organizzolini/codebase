import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WordDetail } from "./word-detail";

import type { WordCandidate } from "../../word-card.types";

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    search,
    to,
  }: Readonly<{ children: string; search: object; to: string }>) => (
    <a href={`${to}?${new URLSearchParams({ ...search }).toString()}`}>
      {children}
    </a>
  ),
}));

const ARMA: WordCandidate = {
  definition: "arms",
  description: "nominative plural",
  lemma: "arma",
  lexemeId: "lexeme-arma",
  partOfSpeech: "noun",
  translations: ["arms", "weapons"],
};

describe(WordDetail, () => {
  it("applies its class name", () => {
    render(
      <WordDetail
        candidate={ARMA}
        className="word-detail"
      />,
    );

    expect(screen.getByTestId("word-detail").className).toBe("word-detail");
  });

  it("lists the lemma, form, translations, and an entry link", () => {
    render(<WordDetail candidate={ARMA} />);

    expect(screen.getByTestId("word-detail").textContent).toContain(
      "arma noun",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Full entry").getAttribute("href")).toBe(
      "/search?query=arma",
    );
  });
});
