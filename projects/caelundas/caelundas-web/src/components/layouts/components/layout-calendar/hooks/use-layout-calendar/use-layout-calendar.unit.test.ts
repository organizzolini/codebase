import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { useLayoutCalendar } from "./use-layout-calendar";

import type { UseLayoutCalendarProperties } from "./use-layout-calendar.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const DAYS = ["2026-02-22", "2026-03-14"] as const;
const EVENTS: UseLayoutCalendarProperties["events"] = [];

function setup(
  layout: UseLayoutCalendarProperties["layout"],
  options: Partial<UseLayoutCalendarProperties> = {},
): ReturnType<
  typeof renderHook<
    ReturnType<typeof useLayoutCalendar>,
    UseLayoutCalendarProperties
  >
> {
  return renderHook(() =>
    useLayoutCalendar({
      anchor: ANCHOR,
      days: DAYS,
      events: EVENTS,
      layout,
      timeZone: "UTC",
      ...options,
    }),
  );
}

describe(useLayoutCalendar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutCalendar({
        anchor: ANCHOR,
        days: DAYS,
        events: EVENTS,
        layout: "calendar-week",
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      blocks: [],
      frame: expect.objectContaining({ view: "week", views: ["week"] }),
      grid: expect.objectContaining({ events: [] }),
    });
  });

  it("keeps its frame and grid across a rerender", () => {
    const { rerender, result } = setup("calendar-week");
    const first = result.current;

    rerender();

    expect(result.current.frame).toBe(first.frame);
    expect(result.current.grid).toBe(first.grid);
    expect(result.current.blocks).toBe(first.blocks);
  });

  it.each([
    ["calendar-week", 7],
    ["calendar-month", 0],
  ] as const)("draws each event of a crowd in the %s", (layout, count) => {
    const events = Array.from({ length: 7 }, (_, index) =>
      createRecord(
        String(index),
        "2026-03-04T10:00:00Z",
        "2026-03-04T11:00:00Z",
      ),
    );

    expect(setup(layout, { events }).result.current.blocks).toHaveLength(count);
  });

  it("frames the month, the week and the day as the scale they are", () => {
    expect(setup("calendar-month").result.current.frame.view).toBe("month");
    expect(setup("calendar-day").result.current.frame.view).toBe("day");
  });
});
