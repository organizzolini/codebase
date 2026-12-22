import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarWeek } from "./use-layout-calendar-week";

describe(useLayoutCalendarWeek, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarWeek(false));

    expect(result.current).toStrictEqual({
      crowdingLimit: CROWDING_LIMITS.week,
      geometry: CONTAINED_GEOMETRY,
    });
  });

  it("scrolls sideways on a phone", () => {
    const { result } = renderHook(() => useLayoutCalendarWeek(true));

    expect(result.current.geometry).toBe(SCROLLING_GEOMETRY);
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useLayoutCalendarWeek(false));
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
