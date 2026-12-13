import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_COLOR_RULES } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.constants";

import { useCalendarColorings } from "./use-calendar-colorings";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

const [RULE] = EVENT_COLOR_RULES;
const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-01T00:00:00Z"),
  groups: [],
  id: "event",
  name: "Event",
  note: "",
  start: new Date("2026-03-01T00:00:00Z"),
  tags: [
    {
      depth: 0,
      id: "tag",
      name: "Tag",
      path: RULE?.path ?? "",
    },
  ],
  timezone: "UTC",
};

describe(useCalendarColorings, () => {
  it("colors the events and the groups by the legend when colors are on", () => {
    const { result } = renderHook(() =>
      useCalendarColorings({
        colors: true,
        events: [EVENT],
        facets: [],
        grouping: [],
      }),
    );

    expect(result.current.events[0]?.color).toBe(RULE?.color);
    expect(result.current.groupColors?.get(RULE?.path ?? "")).toBe(RULE?.color);
    expect(result.current.scheme.legend).toHaveLength(EVENT_COLOR_RULES.length);
  });

  it("leaves the events and the groups uncolored when colors are off", () => {
    const { result } = renderHook(() =>
      useCalendarColorings({
        colors: false,
        events: [EVENT],
        facets: [],
        grouping: [],
      }),
    );

    expect(result.current.events[0]?.color).toBeNull();
    expect(result.current.groupColors).toBeUndefined();
  });

  it("maps each legend key to its color", () => {
    const { result } = renderHook(() =>
      useCalendarColorings({
        colors: true,
        events: [],
        facets: [],
        grouping: [],
      }),
    );
    const { groupColors, scheme } = result.current;

    for (const { color, key } of scheme.legend) {
      expect(groupColors?.get(key)).toBe(color);
    }

    expect(groupColors?.size).toBeGreaterThan(0);
  });

  it("gives the same result while its inputs do not change", () => {
    const properties = {
      colors: true,
      events: [EVENT],
      facets: [],
      grouping: [],
    };
    const { rerender, result } = renderHook(() =>
      useCalendarColorings(properties),
    );
    const first = result.current;

    rerender();

    expect(result.current.events).toBe(first.events);
    expect(result.current.groupColors).toBe(first.groupColors);
    expect(result.current.scheme).toBe(first.scheme);
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCalendarColorings({
        colors: true,
        events: [],
        facets: [],
        grouping: [],
      }),
    );

    expect(result.current).toStrictEqual({
      colorOf: expect.any(Function),
      events: [],
      groupColors: expect.any(Map),
      scheme: expect.anything(),
    });
  });
});
