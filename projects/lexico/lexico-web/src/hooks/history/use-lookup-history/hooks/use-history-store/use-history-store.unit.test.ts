import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHistoryStore } from "./use-history-store";

import type { HistoryEntry } from "../../use-lookup-history.types";

const { recordLookup, recordSearch, recordText } = renderHook(() =>
  useHistoryStore(),
).result.current;

const LOOKUP = {
  definition: null,
  form: "",
  line: 0,
  slug: "aeneid",
  token: 0,
  word: "Arma",
};
const SEARCH: HistoryEntry = { kind: "search", query: "arma", recordedAt: 1 };

describe(useHistoryStore, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHistoryStore());

    expect(result.current).toStrictEqual({
      readLookupHistory: expect.any(Function) as unknown,
      recordLookup: expect.any(Function) as unknown,
      recordSearch: expect.any(Function) as unknown,
      recordText: expect.any(Function) as unknown,
      writeLookupHistory: expect.any(Function) as unknown,
    });
  });

  describe(recordLookup, () => {
    it("puts the lookup first and replaces the same word of the same text", () => {
      const first = recordLookup([], LOOKUP, 1);
      const again = recordLookup(first, { ...LOOKUP, word: "ARMA" }, 2);

      expect(again).toStrictEqual([
        { ...LOOKUP, kind: "lookup", recordedAt: 2, word: "ARMA" },
      ]);
    });
  });

  describe(recordSearch, () => {
    it("puts the search first and replaces an identical one", () => {
      expect(recordSearch([SEARCH], { query: "ARMA" }, 2)).toStrictEqual([
        { kind: "search", query: "ARMA", recordedAt: 2 },
      ]);
    });

    it("records nothing for a blank query", () => {
      expect(recordSearch([SEARCH], { query: "  " }, 2)).toStrictEqual([
        SEARCH,
      ]);
    });
  });

  describe(recordText, () => {
    const draft = { authorName: "Vergil", slug: "aeneid", title: "Aeneid" };

    it("puts the opening first", () => {
      expect(recordText([SEARCH], draft, 2)[0]).toStrictEqual({
        ...draft,
        kind: "text",
        recordedAt: 2,
      });
    });

    it("skips an immediate repeat of the same text", () => {
      const once = recordText([], draft, 1);

      expect(recordText(once, draft, 2)).toStrictEqual(once);
    });
  });
});
