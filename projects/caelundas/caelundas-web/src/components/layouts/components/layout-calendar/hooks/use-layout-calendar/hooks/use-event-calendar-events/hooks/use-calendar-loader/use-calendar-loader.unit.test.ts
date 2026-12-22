import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useCalendarLoader } from "./use-calendar-loader";

describe(useCalendarLoader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarLoader());

    expect(result.current).toStrictEqual({
      toCalendarEvent: expect.anything(),
    });
  });

  it("draws open edges to the ends of the data", () => {
    const { toCalendarEvent } = renderHook(() => useCalendarLoader()).result
      .current;
    const event = createRecord("neptune", "2026-03-04T10:00:00Z");

    expect(
      toCalendarEvent({
        ...event,
        durationMinutes: null,
        end: null,
        start: null,
      }),
    ).toMatchObject({
      end: new Date("2100-12-31T23:59:00Z"),
      start: new Date("1900-01-01T00:00:00Z"),
    });
  });
});
