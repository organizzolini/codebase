import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useWeekEvents } from "./use-week-events";

describe(useWeekEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useWeekEvents());

    expect(result.current).toStrictEqual({
      toCalendarEvents: expect.anything(),
    });
  });
});
