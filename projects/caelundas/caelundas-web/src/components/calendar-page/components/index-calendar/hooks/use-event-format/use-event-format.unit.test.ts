import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { useEventFormat } from "./use-event-format";

describe(useEventFormat, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventFormat());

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
    const { rerender, result } = renderHook(() => useEventFormat());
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

  it("writes an open edge as ongoing, never as a date, and gives it no duration", () => {
    const {
      describeEvent,
      formatDuration,
      formatEventRange,
      formatEventSpan,
      formatEventWhen,
    } = renderHook(() => useEventFormat()).result.current;
    const event = createRecord("neptune", "2090-03-04T10:00:00Z");
    const open = { ...event, durationMinutes: null, end: null };

    expect(formatDuration(null)).toBe("Ongoing");
    expect(describeEvent(open)).toBe("Aspect. Ongoing");
    expect(formatEventRange(open, "UTC")).toBe("10:00 AM – Ongoing");
    expect(formatEventRange({ end: null, start: null }, "UTC")).toBe("Ongoing");
    expect(formatEventSpan(null, event.end, "UTC")).toBe(
      "Ongoing – Mar 4, 2090, 10:00 AM",
    );
    expect(formatEventSpan(null, null, "UTC")).toBe("Ongoing");
    expect(formatEventWhen(open)).toBe("Mar 4, 2090, 10:00 AM – Ongoing");
  });
});
