import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterQuery } from "./use-filter-query";

describe(useFilterQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterQuery());

    expect(result.current).toStrictEqual({
      toFilterParameters: expect.any(Function) as unknown,
      toFilterQuery: expect.any(Function) as unknown,
    });
  });
});
