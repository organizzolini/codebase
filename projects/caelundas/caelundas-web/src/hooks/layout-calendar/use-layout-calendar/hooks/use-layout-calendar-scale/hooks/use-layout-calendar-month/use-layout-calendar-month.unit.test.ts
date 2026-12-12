import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CONTAINED_GEOMETRY } from "../../../../../../../components/layouts/layout-calendar/layout-calendar.constants";

import { useLayoutCalendarMonth } from "./use-layout-calendar-month";

describe(useLayoutCalendarMonth, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarMonth());

    expect(result.current).toStrictEqual({
      geometry: CONTAINED_GEOMETRY,
      tuning: undefined,
    });
  });

  it("keeps each member of its result across a rerender", () => {
    const { rerender, result } = renderHook(() => useLayoutCalendarMonth());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
