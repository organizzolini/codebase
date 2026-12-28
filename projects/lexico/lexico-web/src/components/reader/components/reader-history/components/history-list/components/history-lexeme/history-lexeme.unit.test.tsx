import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HistoryLexeme } from "./history-lexeme";

import type { LexemeResult } from "../../../../../../../lexeme-card/lexeme-card.types";
import type { LookupEntry } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";

vi.hoisted(() => {
  vi.resetModules();
});

import type { UseHistoryLexemeResult } from "./hooks/use-history-lexeme/use-history-lexeme.types";

const getHistoryLexeme = vi.hoisted(() =>
  vi.fn<UseHistoryLexemeResult["getHistoryLexeme"]>(),
);

vi.mock("./hooks/use-history-lexeme/use-history-lexeme", () => ({
  useHistoryLexeme: () => ({ getHistoryLexeme }),
}));

const ENTRY: LookupEntry = {
  definition: "arms",
  form: "nominative plural",
  kind: "lookup",
  lexemeId: "lexeme-arma",
  line: 0,
  recordedAt: 1,
  slug: "aeneid",
  token: 0,
  word: "Arma",
};
const RESULT: LexemeResult = {
  forms: [],
  id: "lexeme-arma",
  lemma: "arma",
  match: { kind: "exact-form" },
  matchedForms: [{ groups: [["nominative", "plural"]], text: "arma" }],
  partOfSpeech: "noun",
  principalParts: ["arma"],
  pronunciations: [],
  source: "WORD_EXACT",
  translations: ["arms"],
};

describe(HistoryLexeme, () => {
  beforeEach(() => {
    vi.mocked(getHistoryLexeme).mockReset();
  });

  it("applies its class name", () => {
    vi.mocked(getHistoryLexeme).mockReturnValue(
      new Promise<LexemeResult | null>(() => {}),
    );
    render(
      <HistoryLexeme
        className="history-lexeme"
        entry={ENTRY}
      />,
    );

    expect(screen.getByTestId("history-lexeme").className).toBe(
      "history-lexeme",
    );
  });

  it("asks for the recorded lexeme, then shows the dictionary's lexeme card", async () => {
    vi.mocked(getHistoryLexeme).mockResolvedValue(RESULT);
    render(<HistoryLexeme entry={ENTRY} />);

    await expect(screen.findByTestId("lexeme-card")).resolves.toBeDefined();
    expect(getHistoryLexeme).toHaveBeenCalledWith(
      {
        lexemeId: "lexeme-arma",
        word: "Arma",
      },
      expect.any(AbortSignal),
    );
    expect(screen.getByText("arms")).toBeDefined();
  });

  it("looks an entry that kept no lexeme up by its word alone", async () => {
    vi.mocked(getHistoryLexeme).mockResolvedValue(RESULT);
    render(<HistoryLexeme entry={{ ...ENTRY, lexemeId: undefined }} />);

    await waitFor(() => {
      expect(getHistoryLexeme).toHaveBeenCalledWith(
        {
          lexemeId: null,
          word: "Arma",
        },
        expect.any(AbortSignal),
      );
    });
  });

  it("tells the reader while the entry loads", () => {
    vi.mocked(getHistoryLexeme).mockReturnValue(
      new Promise<LexemeResult | null>(() => {}),
    );
    render(<HistoryLexeme entry={ENTRY} />);

    expect(screen.getByRole("status").textContent).toBe("Loading the entry…");
  });

  it("says when the word is not in the dictionary", async () => {
    vi.mocked(getHistoryLexeme).mockResolvedValue(null);
    render(<HistoryLexeme entry={ENTRY} />);

    await expect(
      screen.findByText("This word is not in the dictionary."),
    ).resolves.toBeDefined();
  });

  it("says when the entry could not be loaded", async () => {
    vi.mocked(getHistoryLexeme).mockRejectedValue(new Error("offline"));
    render(<HistoryLexeme entry={ENTRY} />);

    await expect(
      screen.findByText("Could not load this entry."),
    ).resolves.toBeDefined();
  });

  it("cancels its read when the reader leaves", () => {
    vi.mocked(getHistoryLexeme).mockReturnValue(
      new Promise<LexemeResult | null>(() => {}),
    );
    const { unmount } = render(<HistoryLexeme entry={ENTRY} />);
    const signal = vi.mocked(getHistoryLexeme).mock.calls[0]?.[1];

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
