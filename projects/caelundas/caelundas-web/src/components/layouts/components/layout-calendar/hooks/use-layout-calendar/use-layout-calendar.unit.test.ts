import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { useLayoutCalendar } from "./use-layout-calendar";

import type { UseLayoutCalendarProperties } from "./use-layout-calendar.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const DAYS = ["2026-02-22", "2026-03-14"] as const;
const NO_FIELDS: UseLayoutCalendarProperties["fields"] = [];
const EVENTS: UseLayoutCalendarProperties["events"] = [];
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const GROUPING: NonNullable<UseLayoutCalendarProperties["grouping"]> = {
  facets: [],
};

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
      compact: false,
      days: DAYS,
      events: EVENTS,
      fields: NO_FIELDS,
      grouping: GROUPING,
      layout,
      opening: OPENING,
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
        compact: false,
        days: DAYS,
        events: EVENTS,
        fields: NO_FIELDS,
        grouping: GROUPING,
        layout: "calendar-week",
        opening: OPENING,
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
    ["the week, by the limit of its narrow columns", { compact: false }, 1],
    ["nothing where the groups divide the days", { isDivided: true }, 7],
  ] as const)("merges in %s", (_, options, count) => {
    const events = Array.from({ length: 7 }, (_event, index) =>
      createRecord(
        String(index),
        "2026-03-04T10:00:00Z",
        "2026-03-04T11:00:00Z",
      ),
    );

    expect(
      setup("calendar-week", { events, ...options }).result.current.blocks,
    ).toHaveLength(count);
  });

  it("frames the month, the week and the day as the scale they are", () => {
    expect(setup("calendar-month").result.current.frame.view).toBe("month");
    expect(setup("calendar-day").result.current.frame.view).toBe("day");
  });
});
