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
      read: new Set(),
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

  it("reads a group open on a day only for a layout that draws days, and drops it there too once its level lacks it", () => {
    const { result } = renderHook(() => ({
      month: useLayoutOpen(true),
      table: useLayoutOpen(),
    }));

    for (const layout of ["month", "table"] as const) {
      act(() => {
        result.current[layout].dispatch({
          id: "/0:a",
          place: "2026-12-15",
          type: "toggle",
        });
      });
    }

    expect([...result.current.month.read]).toStrictEqual(["/0:a"]);
    expect(result.current.table.read.size).toBe(0);

    act(() => {
      result.current.month.prune([]);
      result.current.table.prune([]);
    });

    expect(result.current.month.state.expanded.size).toBe(0);
    expect(result.current.table.state.expanded.size).toBe(1);
  });
});
