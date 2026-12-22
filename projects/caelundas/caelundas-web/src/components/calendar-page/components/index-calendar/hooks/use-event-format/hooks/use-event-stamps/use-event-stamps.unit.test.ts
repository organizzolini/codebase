import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventStamps } from "./use-event-stamps";

const AT = new Date("2026-03-04T15:20:00.000Z");

describe(useEventStamps, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventStamps());

    expect(result.current).toStrictEqual({
      formatDayHeading: expect.any(Function),
      formatEventStamp: expect.any(Function),
      formatEventTime: expect.any(Function),
      readYear: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useEventStamps());
    const first = result.current;

    rerender();

    expect(result.current.formatDayHeading).toBe(first.formatDayHeading);
    expect(result.current.formatEventStamp).toBe(first.formatEventStamp);
    expect(result.current.formatEventTime).toBe(first.formatEventTime);
    expect(result.current.readYear).toBe(first.readYear);
  });

  it("writes the year of an instant in a zone", () => {
    const { readYear } = renderHook(() => useEventStamps()).result.current;

    expect(readYear(new Date("2026-12-31T23:30:00.000Z"), "Asia/Tokyo")).toBe(
      "2027",
    );
  });

  it("writes the time of day in a zone, with a plain space", () => {
    const { formatEventTime } = renderHook(() => useEventStamps()).result
      .current;

    expect(formatEventTime(AT, "UTC")).toBe("3:20 PM");
  });

  it("writes a moment's day and time, with the year on request", () => {
    const { formatEventStamp } = renderHook(() => useEventStamps()).result
      .current;

    expect(formatEventStamp(AT, "UTC")).toBe("Mar 4, 3:20 PM");
    expect(formatEventStamp(AT, "UTC", true)).toBe("Mar 4, 2026, 3:20 PM");
  });

  it("writes a day's heading, and an open edge as ongoing", () => {
    const { formatDayHeading, formatEventStamp, formatEventTime } = renderHook(
      () => useEventStamps(),
    ).result.current;

    expect(formatDayHeading(AT, "UTC")).toBe("Wed 4");
    expect(formatEventStamp(null, "UTC", true)).toBe("Ongoing");
    expect(formatEventTime(null, "UTC")).toBe("Ongoing");
  });
});
