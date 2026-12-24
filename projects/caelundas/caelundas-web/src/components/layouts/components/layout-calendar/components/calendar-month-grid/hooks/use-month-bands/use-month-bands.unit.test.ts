import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMonthBands } from "./use-month-bands";

const WEEKS = [["2026-03-08"]];

describe(useMonthBands, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useMonthBands("grouped", "2026-03-01", WEEKS),
    );

    expect(result.current).toStrictEqual({
      getBarMode: expect.any(Function),
      setAll: expect.any(Function),
      setBarMode: expect.any(Function),
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useMonthBands("grouped", "2026-03-01", WEEKS),
    );
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  it("starts every bar in the state it is given", () => {
    const { result } = renderHook(() =>
      useMonthBands("contracted", "2026-03-01", WEEKS),
    );

    expect(result.current.getBarMode("month")).toBe("contracted");
  });

  it("gives one bar its own state", () => {
    const { result } = renderHook(() =>
      useMonthBands("grouped", "2026-03-01", WEEKS),
    );

    act(() => {
      result.current.setBarMode("2026-03-08")("expanded");
    });

    expect(result.current.getBarMode("2026-03-08")).toBe("expanded");
    expect(result.current.getBarMode("month")).toBe("grouped");
  });

  it("sets every bar at once, dropping the state each had of its own", () => {
    const { result } = renderHook(() =>
      useMonthBands("grouped", "2026-03-01", WEEKS),
    );

    act(() => {
      result.current.setBarMode("month")("expanded");
    });
    act(() => {
      result.current.setAll("contracted");
    });

    expect(result.current.getBarMode("month")).toBe("contracted");
    expect(result.current.getBarMode("2026-03-08")).toBe("contracted");
  });

  it("takes a new state from the link over what its bars hold", () => {
    const { rerender, result } = renderHook(
      (initial: "contracted" | "grouped") =>
        useMonthBands(initial, "2026-03-01", WEEKS),
      { initialProps: "grouped" },
    );

    act(() => {
      result.current.setBarMode("month")("expanded");
    });
    rerender("contracted");

    expect(result.current.getBarMode("month")).toBe("contracted");
  });
});
