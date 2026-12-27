import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { WordCard } from "./word-card";

import type { WordCandidate, WordCardToken } from "./word-card.types";

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: Readonly<{ children: string }>) => (
    <a href="/">{children}</a>
  ),
}));
import type { UseWordCandidatesResult } from "./hooks/use-word-candidates/use-word-candidates.types";

const getWordCandidates = vi.hoisted(() =>
  vi.fn<UseWordCandidatesResult["getWordCandidates"]>(),
);

vi.mock("./hooks/use-word-candidates/use-word-candidates", () => ({
  useWordCandidates: () => ({ getWordCandidates }),
}));

const TOKEN: WordCardToken = {
  data: "Arma",
  id: "token-0",
  index: 0,
  isPunctuation: false,
};
const ARMA: WordCandidate = {
  definition: "arms",
  description: "nominative plural",
  lemma: "arma",
  lexemeId: "lexeme-arma",
  partOfSpeech: "noun",
  translations: ["arms", "weapons"],
};

describe(WordCard, () => {
  beforeEach(() => {
    vi.mocked(getWordCandidates).mockReset();
  });

  it("applies its class name", () => {
    render(
      <WordCard
        className="word-card"
        token={TOKEN}
      />,
    );

    expect(screen.getByTestId("word-card").className).toBe("word-card");
  });

  it("shows the word as its button label", () => {
    render(<WordCard token={TOKEN} />);

    expect(screen.getByRole("button", { name: "Arma" })).toBeDefined();
  });

  it("is a native button that keyboard focus reaches, and a click on it opens the card", async () => {
    vi.mocked(getWordCandidates).mockResolvedValue([ARMA]);
    render(<WordCard token={TOKEN} />);
    const word = screen.getByRole("button", { name: "Arma" });

    word.focus();

    expect(document.activeElement).toBe(word);
    expect(word.tabIndex).toBe(0);

    // jsdom sends no click for Enter on a focused button, as a browser does.
    fireEvent.click(word);

    await expect(screen.findByText("arms")).resolves.toBeDefined();
  });

  it("lists every translation of the lexeme with its lemma and form", async () => {
    vi.mocked(getWordCandidates).mockResolvedValue([ARMA]);
    render(<WordCard token={TOKEN} />);

    fireEvent.click(screen.getByRole("button", { name: "Arma" }));

    const translations = await screen.findByRole("list", {
      name: "Translations",
    });

    expect(translations.textContent).toContain("weapons");
    expect(screen.getByText("nominative plural")).toBeDefined();
    expect(screen.getByText("arma")).toBeDefined();
  });

  it("says the lookup failed, then shows the readings when the reader reopens it", async () => {
    vi.mocked(getWordCandidates)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([ARMA]);
    render(<WordCard token={TOKEN} />);
    const word = screen.getByRole("button", { name: "Arma" });

    fireEvent.click(word);

    await expect(
      screen.findByText(/Could not look up this word/u),
    ).resolves.toBeDefined();

    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    fireEvent.click(word);

    await expect(screen.findByText("arms")).resolves.toBeDefined();
    expect(screen.queryByText(/Could not look up this word/u)).toBeNull();
  });

  it("tells the reader a lookup is under way until the readings arrive", async () => {
    vi.mocked(getWordCandidates).mockReturnValue(
      new Promise<WordCandidate[]>(() => {}),
    );
    render(<WordCard token={TOKEN} />);

    fireEvent.click(screen.getByRole("button", { name: "Arma" }));

    await expect(
      screen.findByText(/Looking up the word/u),
    ).resolves.toBeDefined();
  });

  it("records the lookup but opens no card while the history is open", async () => {
    vi.mocked(getWordCandidates).mockResolvedValue([ARMA]);
    const onLookup = vi.fn<(lookup: unknown) => void>();
    render(
      <WordCard
        onLookup={onLookup}
        token={TOKEN}
        isHistoryOpen
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Arma" }));

    await waitFor(() => {
      expect(onLookup).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByTestId("word-card-content")).toBeNull();
  });

  it("cancels its lookup when the reader leaves, and records nothing", async () => {
    vi.mocked(getWordCandidates).mockImplementation(
      async (_tokenId, signal) =>
        new Promise<WordCandidate[]>((_resolve, reject) => {
          signal?.addEventListener("abort", () => {
            reject(new Error("left"));
          });
        }),
    );
    const onLookup = vi.fn<(recorded: unknown) => void>();
    const { unmount } = render(
      <WordCard
        onLookup={onLookup}
        token={TOKEN}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Arma" }));
    const signal = vi.mocked(getWordCandidates).mock.calls[0]?.[1];

    expect(signal?.aborted).toBe(false);

    unmount();
    await expect(
      vi.mocked(getWordCandidates).mock.results[0]?.value,
    ).rejects.toThrow("left");

    expect(signal?.aborted).toBe(true);
    expect(onLookup).not.toHaveBeenCalled();
  });
});
