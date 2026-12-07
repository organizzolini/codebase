import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarFormat } from "./use-calendar-format";

describe(useCalendarFormat, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarFormat());

    expect(result.current).toStrictEqual({
      describeEvent: expect.anything(),
      formatDayHeading: expect.anything(),
      formatDuration: expect.anything(),
      formatEventRange: expect.anything(),
      formatEventSpan: expect.anything(),
      formatEventStamp: expect.anything(),
      formatEventTime: expect.anything(),
      formatEventWhen: expect.anything(),
    });
  });
});
