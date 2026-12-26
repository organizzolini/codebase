import { act, renderHook } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { CalendarGroupsContext } from "../../../../layout-calendar.constants";

import { usePeriodBands } from "./use-period-bands";

import type { CalendarGroupsValue } from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

const PLACES = ["m2026-03-29", "w2026-03-29"];

describe(usePeriodBands, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePeriodBands("grouped", PLACES));

    expect(result.current).toStrictEqual({
      getBarMode: expect.any(Function),
      setAll: expect.any(Function),
      setBarMode: expect.any(Function),
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      usePeriodBands("grouped", PLACES),
    );
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  it("starts every bar in the state it is given", () => {
    const { result } = renderHook(() => usePeriodBands("contracted", PLACES));

    expect(result.current.getBarMode("month")).toBe("contracted");
  });

  it("gives one bar its own state", () => {
    const { result } = renderHook(() => usePeriodBands("grouped", PLACES));

    act(() => {
      result.current.setBarMode("2026-03-08")("expanded");
    });

    expect(result.current.getBarMode("2026-03-08")).toBe("expanded");
    expect(result.current.getBarMode("month")).toBe("grouped");
  });

  it("sets every bar at once, dropping the state each had of its own", () => {
    const { result } = renderHook(() => usePeriodBands("grouped", PLACES));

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
      (initial: "contracted" | "grouped") => usePeriodBands(initial, PLACES),
      { initialProps: "grouped" },
    );

    act(() => {
      result.current.setBarMode("month")("expanded");
    });
    rerender("contracted");

    expect(result.current.getBarMode("month")).toBe("contracted");
  });

  it("opens or closes the very places its bars draw", () => {
    const setPlaces = vi.fn<CalendarGroupsValue["setPlaces"]>();
    const { result } = renderHook(() => usePeriodBands("grouped", PLACES), {
      wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
        createElement(
          CalendarGroupsContext,
          { value: { ...use(CalendarGroupsContext), setPlaces } },
          children,
        ),
    });

    act(() => {
      result.current.setAll("expanded");
    });

    expect(setPlaces).toHaveBeenCalledExactlyOnceWith(PLACES, true);
  });
});
