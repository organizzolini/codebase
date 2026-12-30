import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";

import { useEventFormat } from "./use-event-format";

describe(useEventFormat, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventFormat());

    expect(result.current).toStrictEqual({
      describeEvent: expect.anything(),
      formatDayHeading: expect.anything(),
      formatDayName: expect.anything(),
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
    expect(result.current.formatDayName).toBe(first.formatDayName);
    expect(result.current.formatDuration).toBe(first.formatDuration);
    expect(result.current.formatEventRange).toBe(first.formatEventRange);
    expect(result.current.formatEventSpan).toBe(first.formatEventSpan);
    expect(result.current.formatEventStamp).toBe(first.formatEventStamp);
    expect(result.current.formatEventTime).toBe(first.formatEventTime);
    expect(result.current.formatEventWhen).toBe(first.formatEventWhen);
  });

  it("writes an open edge and its length as endless, never as a date", () => {
    const {
      describeEvent,
      formatEventRange,
      formatEventSpan,
      formatEventStamp,
      formatEventWhen,
    } = renderHook(() => useEventFormat()).result.current;
    const open = {
      ...createRecord("neptune", "2090-03-04T10:00:00Z"),
      durationMinutes: Infinity,
      end: OPEN_END,
    };

    expect(describeEvent(open)).toBe("Event Type / Aspect. ∞");
    expect(formatEventRange(open, "UTC")).toBe("10:00 AM – ∞");
    expect(formatEventSpan(OPEN_START, open.start, "UTC")).toBe(
      "∞ – Mar 4, 2090, 10:00 AM",
    );
    expect(formatEventStamp(OPEN_START, "Asia/Tokyo", true)).toBe("∞");
    expect(formatEventWhen(open)).toBe("Mar 4, 2090, 10:00 AM – ∞ · ∞");
  });
});
