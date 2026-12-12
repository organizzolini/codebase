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

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCalendarFormat());
    const first = result.current;

    rerender();

    expect(result.current.describeEvent).toBe(first.describeEvent);
    expect(result.current.formatDayHeading).toBe(first.formatDayHeading);
    expect(result.current.formatDuration).toBe(first.formatDuration);
    expect(result.current.formatEventRange).toBe(first.formatEventRange);
    expect(result.current.formatEventSpan).toBe(first.formatEventSpan);
    expect(result.current.formatEventStamp).toBe(first.formatEventStamp);
    expect(result.current.formatEventTime).toBe(first.formatEventTime);
    expect(result.current.formatEventWhen).toBe(first.formatEventWhen);
  });
});
