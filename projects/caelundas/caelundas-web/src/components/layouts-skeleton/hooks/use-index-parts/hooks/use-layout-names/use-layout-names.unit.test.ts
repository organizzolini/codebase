import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutNames } from "./use-layout-names";

describe(useLayoutNames, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutNames());

    expect(result.current).toStrictEqual({
      getDefaultLayout: expect.any(Function),
      toEventCalendarView: expect.any(Function),
    });
  });

  it("shows the table at a phone's width and the month on anything wider", () => {
    const { getDefaultLayout } = renderHook(() => useLayoutNames()).result
      .current;

    expect(getDefaultLayout(false)).toBe("table");
    expect(getDefaultLayout(true)).toBe("calendar-month");
  });

  it("names the calendar's own view", () => {
    const { toEventCalendarView } = renderHook(() => useLayoutNames()).result
      .current;

    expect(toEventCalendarView("calendar-week")).toBe("week");
  });
});
