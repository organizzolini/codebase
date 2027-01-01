import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import {
  PAGE_WEEK_GEOMETRY,
  SCROLLING_GEOMETRY,
  WEEK_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import { useLayoutCalendarWeek } from "./use-layout-calendar-week";

describe(useLayoutCalendarWeek, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarWeek(false));

    expect(result.current).toStrictEqual({
      crowdingLimit: CROWDING_LIMITS.week,
      geometry: WEEK_GEOMETRY,
    });
  });

  it("scrolls sideways on a phone", () => {
    const { result } = renderHook(() => useLayoutCalendarWeek(true));

    expect(result.current.geometry).toBe(SCROLLING_GEOMETRY);
  });

  it("scrolls with a wide page whose filters float below, but sideways on a phone", () => {
    const wide = renderHook(() => useLayoutCalendarWeek(false, true));
    const phone = renderHook(() => useLayoutCalendarWeek(true, true));

    expect(wide.result.current.geometry).toBe(PAGE_WEEK_GEOMETRY);
    expect(phone.result.current.geometry).toBe(SCROLLING_GEOMETRY);
  });

  it("keeps each member of its result across a rerender", () => {
    expect(
      readChangedMembers(() => useLayoutCalendarWeek(false)),
    ).toStrictEqual([]);
  });
});
