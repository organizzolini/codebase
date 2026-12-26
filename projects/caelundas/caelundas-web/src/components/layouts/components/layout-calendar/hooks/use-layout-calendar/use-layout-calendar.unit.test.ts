import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutCalendar } from "./use-layout-calendar";

import type { UseLayoutCalendarProperties } from "./use-layout-calendar.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const NO_FIELDS: UseLayoutCalendarProperties["fields"] = [];
const EVENTS: UseLayoutCalendarProperties["events"] = [];
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const GROUPING: NonNullable<UseLayoutCalendarProperties["grouping"]> = {
  levels: [],
};

function setup(
  layout: UseLayoutCalendarProperties["layout"],
  compact = false,
): ReturnType<
  typeof renderHook<
    ReturnType<typeof useLayoutCalendar>,
    UseLayoutCalendarProperties
  >
> {
  return renderHook(() =>
    useLayoutCalendar({
      anchor: ANCHOR,
      compact,
      events: EVENTS,
      fields: NO_FIELDS,
      grouping: GROUPING,
      layout,
      opening: OPENING,
      timeZone: "UTC",
    }),
  );
}

describe(useLayoutCalendar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutCalendar({
        anchor: ANCHOR,
        compact: false,
        events: EVENTS,
        fields: NO_FIELDS,
        grouping: GROUPING,
        layout: "calendar-week",
        opening: OPENING,
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      contentClassName: undefined,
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
    expect(result.current.contentClassName).toBe(first.contentClassName);
  });

  it("scrolls the content of a phone's week", () => {
    expect(setup("calendar-week", true).result.current.contentClassName).toBe(
      "overflow-auto",
    );
    expect(
      setup("calendar-day", true).result.current.contentClassName,
    ).toBeUndefined();
  });

  it("frames the month, the week and the day as the scale they are", () => {
    expect(setup("calendar-month").result.current.frame.view).toBe("month");
    expect(setup("calendar-day").result.current.frame.view).toBe("day");
  });
});
