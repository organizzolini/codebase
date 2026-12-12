import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useListKeys } from "./use-list-keys";

describe(useListKeys, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useListKeys("row", 1));

    expect(result.current).toStrictEqual({ keys: ["row-0"] });
  });

  it("names each item of a list by its prefix and place", () => {
    const { result } = renderHook(() => useListKeys("row", 3));

    expect(result.current.keys).toStrictEqual(["row-0", "row-1", "row-2"]);
  });

  it("names nothing for an empty list", () => {
    const { result } = renderHook(() => useListKeys("row", 0));

    expect(result.current.keys).toStrictEqual([]);
  });

  it("returns the same keys across a rerender with the same inputs", () => {
    const { rerender, result } = renderHook(() => useListKeys("row", 3));
    const first = result.current.keys;

    rerender();

    expect(result.current.keys).toBe(first);
  });

  it("names the items afresh when the count changes", () => {
    const { rerender, result } = renderHook(
      ({ count }) => useListKeys("row", count),
      { initialProps: { count: 1 } },
    );

    rerender({ count: 2 });

    expect(result.current.keys).toStrictEqual(["row-0", "row-1"]);
  });
});
