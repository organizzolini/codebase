import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupSort } from "./use-group-sort";

const PROPERTIES = { facets: [], sort: undefined };

describe(useGroupSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupSort(PROPERTIES));

    expect(result.current).toStrictEqual({
      groupSort: expect.anything(),
      roots: new Map(),
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupSort(PROPERTIES));
    const first = result.current;

    rerender();

    expect(result.current.groupSort).toBe(first.groupSort);
    expect(result.current.roots).toBe(first.roots);
  });
});
