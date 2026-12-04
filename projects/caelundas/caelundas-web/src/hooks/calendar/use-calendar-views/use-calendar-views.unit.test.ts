import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarViews } from "./use-calendar-views";

describe(useCalendarViews, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarViews());

    expect(result.current).toStrictEqual({
      getDefaultCalendarView: expect.any(Function) as unknown,
      toEventCalendarView: expect.any(Function) as unknown,
    });
  });
});
