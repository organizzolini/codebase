import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableOpen } from "./use-table-open";

describe(useTableOpen, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableOpen());

    expect(result.current).toStrictEqual({
      dispatch: expect.any(Function),
      open: expect.any(Function),
      prune: expect.any(Function),
      state: expect.anything(),
    });
  });

  it("opens the groups a read brought in", () => {
    const { result } = renderHook(() => useTableOpen());

    act(() => {
      result.current.open(["/0:a", "/0:a/1:x"]);
    });

    expect([...result.current.state.expanded]).toStrictEqual([
      "/0:a",
      "/0:a/1:x",
    ]);
  });

  it("opens a group, and drops the ids a level lacks", () => {
    const { result } = renderHook(() => useTableOpen());

    act(() => {
      result.current.dispatch({ id: "/0:a", type: "toggle" });
    });

    expect(result.current.state.expanded.has("/0:a")).toBe(true);

    act(() => {
      result.current.prune([]);
    });

    expect(result.current.state.expanded.size).toBe(0);
  });
});
