import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHistoryList } from "./use-history-list";

import type { HistoryEntry } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";

const { entryDetail, entryKey, entryOrigin, entryTitle } = renderHook(() =>
  useHistoryList(),
).result.current;

const LOOKUP: HistoryEntry = {
  definition: null,
  form: "nominative plural",
  kind: "lookup",
  line: 3,
  recordedAt: 1,
  slug: "vergil-aeneid-1",
  title: "Aeneid",
  token: 2,
  word: "Arma",
};
const TEXT: HistoryEntry = {
  authorName: "Vergil",
  kind: "text",
  recordedAt: 2,
  slug: "vergil-aeneid-1",
  title: "Aeneid",
};
const SEARCH: HistoryEntry = { kind: "search", query: "Arma", recordedAt: 3 };

describe(useHistoryList, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHistoryList());

    expect(result.current).toStrictEqual({
      entryDetail: expect.any(Function) as unknown,
      entryKey: expect.any(Function) as unknown,
      entryOrigin: expect.any(Function) as unknown,
      entryTitle: expect.any(Function) as unknown,
    });
  });

  describe(entryDetail, () => {
    it("is the form of a lookup and empty for the others", () => {
      expect(entryDetail(LOOKUP)).toBe("nominative plural");
      expect(entryDetail(TEXT)).toBe("");
      expect(entryDetail(SEARCH)).toBe("");
    });
  });

  describe(entryKey, () => {
    it("is unique to the lookup, the text opening, or the search", () => {
      expect(entryKey(LOOKUP)).toBe("lookup-vergil-aeneid-1-3-2");
      expect(entryKey(TEXT)).toBe("text-vergil-aeneid-1-2");
      expect(entryKey(SEARCH)).toBe("search-arma");
    });
  });

  describe(entryOrigin, () => {
    it("names the text of a lookup, its author, or the search", () => {
      expect(entryOrigin(LOOKUP)).toBe("Aeneid");
      expect(entryOrigin({ ...LOOKUP, title: undefined })).toBe(
        "vergil-aeneid-1",
      );
      expect(entryOrigin(TEXT)).toBe("Opened text by Vergil");
      expect(entryOrigin(SEARCH)).toBe("Search");
    });
  });

  describe(entryTitle, () => {
    it("is the word, the text title, or the query", () => {
      expect(entryTitle(LOOKUP)).toBe("Arma");
      expect(entryTitle(TEXT)).toBe("Aeneid");
      expect(entryTitle(SEARCH)).toBe("Arma");
    });
  });
});
