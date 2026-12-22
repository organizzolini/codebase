import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CONTAINED_GEOMETRY } from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarDay } from "./use-layout-calendar-day";

describe(useLayoutCalendarDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarDay(false));

    expect(result.current).toStrictEqual({
      crowdingLimit: CROWDING_LIMITS.day,
      geometry: CONTAINED_GEOMETRY,
    });
  });

  it("merges as a week does on a phone", () => {
    const { result } = renderHook(() => useLayoutCalendarDay(true));

    expect(result.current.crowdingLimit).toBe(CROWDING_LIMITS.week);
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useLayoutCalendarDay(false));
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
