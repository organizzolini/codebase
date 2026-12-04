import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarEvents } from "./use-calendar-events";

describe(useCalendarEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarEvents());

    expect(result.current).toStrictEqual({
      toCalendarEvent: expect.any(Function) as unknown,
    });
  });
});
