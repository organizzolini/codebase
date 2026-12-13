import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../../components/layouts/layout-calendar/layout-calendar.constants";
import { CLUSTER_TUNING } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarScale } from "./use-layout-calendar-scale";

describe(useLayoutCalendarScale, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutCalendarScale({ compact: false, layout: "week" }),
    );

    expect(result.current).toStrictEqual({
      geometry: CONTAINED_GEOMETRY,
      tuning: CLUSTER_TUNING.week,
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutCalendarScale({ compact: true, layout: "week" }),
    );
    const first = result.current;

    rerender();

    expect(result.current.geometry).toBe(first.geometry);
    expect(result.current.tuning).toBe(first.tuning);
  });

  it("merges nothing in the month, and as the week does in a phone's day", () => {
    const month = renderHook(() =>
      useLayoutCalendarScale({ compact: false, layout: "month" }),
    );
    const day = renderHook(() =>
      useLayoutCalendarScale({ compact: true, layout: "day" }),
    );

    expect(month.result.current.tuning).toBeUndefined();
    expect(day.result.current.tuning).toBe(CLUSTER_TUNING.week);
    expect(
      renderHook(() =>
        useLayoutCalendarScale({ compact: true, layout: "week" }),
      ).result.current.geometry,
    ).toBe(SCROLLING_GEOMETRY);
  });
});
