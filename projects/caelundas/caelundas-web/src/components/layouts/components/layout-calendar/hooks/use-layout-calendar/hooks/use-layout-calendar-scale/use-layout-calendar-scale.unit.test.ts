import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarScale } from "./use-layout-calendar-scale";

describe(useLayoutCalendarScale, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutCalendarScale({ compact: false, layout: "calendar-week" }),
    );

    expect(result.current).toStrictEqual({
      crowdingLimit: CROWDING_LIMITS.week,
      geometry: CONTAINED_GEOMETRY,
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutCalendarScale({ compact: true, layout: "calendar-week" }),
    );
    const first = result.current;

    rerender();

    expect(result.current.geometry).toBe(first.geometry);
    expect(result.current.crowdingLimit).toBe(first.crowdingLimit);
  });

  it("merges nothing in the month, and as the week does in a phone's day", () => {
    const month = renderHook(() =>
      useLayoutCalendarScale({ compact: false, layout: "calendar-month" }),
    );
    const day = renderHook(() =>
      useLayoutCalendarScale({ compact: true, layout: "calendar-day" }),
    );

    expect(month.result.current.crowdingLimit).toBeUndefined();
    expect(day.result.current.crowdingLimit).toBe(CROWDING_LIMITS.week);
    expect(
      renderHook(() =>
        useLayoutCalendarScale({ compact: true, layout: "calendar-week" }),
      ).result.current.geometry,
    ).toBe(SCROLLING_GEOMETRY);
  });
});
