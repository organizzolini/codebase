import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEntryKind } from "./use-entry-kind";

import type { HistoryEntry } from "../use-lookup-history/use-lookup-history.types";

const { isLookupEntry, isTextEntry } = renderHook(() => useEntryKind()).result
  .current;

const LOOKUP: HistoryEntry = {
  definition: null,
  form: "",
  kind: "lookup",
  line: 0,
  recordedAt: 1,
  slug: "aeneid",
  token: 0,
  word: "arma",
};
const TEXT: HistoryEntry = {
  authorName: "Vergil",
  kind: "text",
  recordedAt: 2,
  slug: "aeneid",
  title: "Aeneid",
};
const SEARCH: HistoryEntry = { kind: "search", query: "arma", recordedAt: 3 };

describe(useEntryKind, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEntryKind());

    expect(result.current).toStrictEqual({
      isLookupEntry: expect.any(Function) as unknown,
      isTextEntry: expect.any(Function) as unknown,
    });
  });

  it("tells a word lookup from the other entries", () => {
    expect(isLookupEntry(LOOKUP)).toBe(true);
    expect(isLookupEntry(TEXT)).toBe(false);
    expect(isLookupEntry(SEARCH)).toBe(false);
  });

  it("tells a text opening from the other entries", () => {
    expect(isTextEntry(TEXT)).toBe(true);
    expect(isTextEntry(LOOKUP)).toBe(false);
    expect(isTextEntry(SEARCH)).toBe(false);
  });
});
