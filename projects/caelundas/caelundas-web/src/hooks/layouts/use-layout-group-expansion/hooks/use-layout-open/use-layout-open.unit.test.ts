import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutOpen } from "./use-layout-open";

describe(useLayoutOpen, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutOpen());

    expect(result.current).toStrictEqual({
      dispatch: expect.any(Function),
      open: expect.any(Function),
      prune: expect.any(Function),
      state: expect.anything(),
    });
  });

  it("opens the groups a read brought in", () => {
    const { result } = renderHook(() => useLayoutOpen());

    act(() => {
      result.current.open(["/0:a", "/0:a/1:x"]);
    });

    expect([...result.current.state.expanded]).toStrictEqual([
      "/0:a",
      "/0:a/1:x",
    ]);
  });

  it("opens a group, and drops the ids a level lacks", () => {
    const { result } = renderHook(() => useLayoutOpen());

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
