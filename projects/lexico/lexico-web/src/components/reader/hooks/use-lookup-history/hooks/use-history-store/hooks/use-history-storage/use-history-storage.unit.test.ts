import { renderHook } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { useHistoryStorage } from "./use-history-storage";

const { readLookupHistory, writeLookupHistory } = renderHook(() =>
  useHistoryStorage(),
).result.current;

describe(useHistoryStorage, () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  afterAll(() => {
    globalThis.localStorage.clear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useHistoryStorage());

    expect(result.current).toStrictEqual({
      readLookupHistory: expect.any(Function) as unknown,
      writeLookupHistory: expect.any(Function) as unknown,
    });
  });

  it("reads back the history written", () => {
    const entries = [{ kind: "search" as const, query: "arma", recordedAt: 1 }];

    writeLookupHistory(entries);

    expect(readLookupHistory()).toStrictEqual(entries);
  });

  it("reads none when storage is empty or holds something else", () => {
    expect(readLookupHistory()).toStrictEqual([]);

    globalThis.localStorage.setItem("lexico-lookup-history", "not json");

    expect(readLookupHistory()).toStrictEqual([]);
  });
});
