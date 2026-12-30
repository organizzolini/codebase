import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { CONTAINED_GEOMETRY } from "../../../../../../layout-calendar.constants";

import { useLayoutCalendarMonth } from "./use-layout-calendar-month";

describe(useLayoutCalendarMonth, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutCalendarMonth());

    expect(result.current).toStrictEqual({
      crowdingLimit: undefined,
      geometry: CONTAINED_GEOMETRY,
    });
  });

  it("keeps each member of its result across a rerender", () => {
    expect(readChangedMembers(() => useLayoutCalendarMonth())).toStrictEqual(
      [],
    );
  });
});
