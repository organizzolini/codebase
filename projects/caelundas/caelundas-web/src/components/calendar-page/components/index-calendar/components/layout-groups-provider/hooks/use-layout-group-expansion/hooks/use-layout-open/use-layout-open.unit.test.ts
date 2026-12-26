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

  it("reads a group open on a day only for a layout that draws a month, and drops it there too once its level lacks it", () => {
    const { result } = renderHook(() => ({
      month: useLayoutOpen("month"),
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

  it("reads for an all-day row the loaded groups a whole column opens, and never a block's", () => {
    const { result } = renderHook(() => useLayoutOpen("all-day"));

    act(() => {
      result.current.dispatch({
        groupIds: ["/0:a", "/0:b"],
        groupLevels: [0, 0],
        type: "register",
      });
      result.current.dispatch({
        id: "/0:a",
        place: "b1",
        type: "toggle",
      });
    });

    expect(result.current.read.size).toBe(0);

    act(() => {
      result.current.dispatch({
        isOpen: true,
        places: ["a2026-12-15"],
        type: "place",
      });
    });

    expect([...result.current.read]).toStrictEqual(["/0:a", "/0:b"]);
  });

  it("reads a year's group in each month it is open in, and drops it in all once its level lacks it", () => {
    const { result } = renderHook(() => useLayoutOpen("year"));

    for (const [place, id] of [
      ["2026-03", "/0:a"],
      ["2026-04", "/0:a"],
      ["2026-04", "/0:b"],
    ] as const) {
      act(() => {
        result.current.dispatch({ id, place, type: "toggle" });
      });
    }

    expect([...result.current.read]).toStrictEqual([
      "2026-03/0:a",
      "2026-04/0:a",
      "2026-04/0:b",
    ]);

    act(() => {
      result.current.prune(["2026-04/0:b"]);
    });

    expect([...result.current.state.expanded]).toStrictEqual(["2026-04/0:b"]);
  });
});
