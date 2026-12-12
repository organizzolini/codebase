import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../../../../components/layouts/layout-calendar/layout-calendar.constants";
import { CLUSTER_TUNING } from "../../../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarWeek } from "./use-layout-calendar-week";

describe(useLayoutCalendarWeek, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarWeek(false));

    expect(result.current).toStrictEqual({
      geometry: CONTAINED_GEOMETRY,
      tuning: CLUSTER_TUNING.week,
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
