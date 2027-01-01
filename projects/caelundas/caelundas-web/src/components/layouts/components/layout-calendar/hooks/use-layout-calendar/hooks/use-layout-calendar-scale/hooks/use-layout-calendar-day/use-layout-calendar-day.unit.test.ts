import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import {
  CONTAINED_GEOMETRY,
  PAGE_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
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

  it("scrolls with a wide page whose filters float below", () => {
    const { result } = renderHook(() => useLayoutCalendarDay(false, true));

    expect(result.current).toStrictEqual({
      crowdingLimit: CROWDING_LIMITS.day,
      geometry: PAGE_GEOMETRY,
    });
    expect(
      renderHook(() => useLayoutCalendarDay(true, true)).result.current
        .geometry,
    ).toBe(CONTAINED_GEOMETRY);
  });

  it("keeps each member of its result across a rerender", () => {
    expect(readChangedMembers(() => useLayoutCalendarDay(false))).toStrictEqual(
      [],
    );
  });
});
