import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHistoryCard } from "./use-history-card";

import type { HistoryEntry } from "../../../reader/hooks/use-lookup-history/use-lookup-history.types";

const { cardSummary, formatRecordedAt } = renderHook(() => useHistoryCard())
  .result.current;

const LOOKUP: HistoryEntry = {
  definition: "arms",
  form: "nominative plural",
  kind: "lookup",
  line: 0,
  recordedAt: 1,
  slug: "vergil-aeneid-1",
  title: "Aeneid",
  token: 0,
  word: "Arma",
};

describe(useHistoryCard, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHistoryCard());

    expect(result.current).toStrictEqual({
      cardSummary: expect.any(Function) as unknown,
      formatRecordedAt: expect.any(Function) as unknown,
    });
  });

  describe(cardSummary, () => {
    it("gives a lookup's translation and the text it came from", () => {
      expect(cardSummary(LOOKUP)).toBe("arms. From Aeneid");
    });

    it("names the slug when a lookup has no definition or title", () => {
      expect(
        cardSummary({ ...LOOKUP, definition: null, title: undefined }),
      ).toBe("From vergil-aeneid-1");
    });

    it("says what text was opened, and by whom", () => {
      expect(
        cardSummary({
          authorName: "Vergil",
          kind: "text",
          recordedAt: 2,
          slug: "aeneid",
          title: "Aeneid",
        }),
      ).toBe("Opened Aeneid by Vergil");
    });

    it("says what was searched for", () => {
      expect(
        cardSummary({ kind: "search", query: "arma", recordedAt: 3 }),
      ).toBe("Searched for arma");
    });
  });

  describe(formatRecordedAt, () => {
    it("writes the year the entry was recorded in", () => {
      expect(formatRecordedAt(Date.UTC(2024, 5, 15, 12))).toContain("2024");
    });
  });
});
