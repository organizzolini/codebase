import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CONTAINED_GEOMETRY } from "../../../../../../../components/layouts/layout-calendar/layout-calendar.constants";
import { CLUSTER_TUNING } from "../../../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarDay } from "./use-layout-calendar-day";

describe(useLayoutCalendarDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarDay(false));

    expect(result.current).toStrictEqual({
      geometry: CONTAINED_GEOMETRY,
      tuning: CLUSTER_TUNING.day,
    });
  });

  it("merges as a week does on a phone", () => {
    const { result } = renderHook(() => useLayoutCalendarDay(true));

    expect(result.current.tuning).toBe(CLUSTER_TUNING.week);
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
