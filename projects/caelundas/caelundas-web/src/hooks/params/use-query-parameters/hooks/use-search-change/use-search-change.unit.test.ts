import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSearchChange } from "./use-search-change";

describe(useSearchChange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSearchChange());

    expect(result.current).toStrictEqual({ mergeSearch: expect.any(Function) });
  });

  it("writes a change over the link, leaving the rest", () => {
    const { mergeSearch } = renderHook(() => useSearchChange()).result.current;

    expect(mergeSearch({ page: 2 })({ fold: "group", page: 1 })).toStrictEqual({
      fold: "group",
      page: 2,
    });
  });
});
