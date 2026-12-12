import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryFacet } from "./use-query-facet";

describe(useQueryFacet, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryFacet("Name", "ASC"));

    expect(result.current).toStrictEqual({
      ariaLabel: "Sorted by Name, ascending",
      Arrow: expect.anything(),
      name: "ascending",
      reverseTo: "DESC",
    });
  });

  it("names nothing for a facet with no direction", () => {
    const { result } = renderHook(() => useQueryFacet("Name", undefined));

    expect(result.current).toBeUndefined();
  });

  it("turns a descending facet to ascending", () => {
    const { result } = renderHook(() => useQueryFacet("Name", "DESC"));

    expect(result.current).toMatchObject({
      name: "descending",
      reverseTo: "ASC",
    });
  });
});
