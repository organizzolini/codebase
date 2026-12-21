import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventCalendarEvents } from "./use-event-calendar-events";

describe(useEventCalendarEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventCalendarEvents());

    expect(result.current).toStrictEqual({
      toCalendarEvents: expect.anything(),
    });
  });
});
