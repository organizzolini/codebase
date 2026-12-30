import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_COLOR_RULES } from "./calendar-colors.constants";
import { useGroupColorings } from "./use-group-colorings";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";

const [RULE] = EVENT_COLOR_RULES;
const EVENT: CalendarEventRecord = {
  attributes: [
    {
      depth: 1,
      id: RULE?.path ?? "",
      name: "Attribute",
      names: ["Attribute"],
      path: RULE?.path ?? "",
    },
  ],
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-01T00:00:00Z"),
  id: "event",
  name: "Event",
  note: "",
  start: new Date("2026-03-01T00:00:00Z"),
  timezone: "UTC",
};

describe(useGroupColorings, () => {
  it("colors the events and the groups by the legend when colors are on", () => {
    const { result } = renderHook(() =>
      useGroupColorings({
        colors: true,
        events: [EVENT],
        grouping: { facets: [] },
        valuedAttributes: [],
      }),
    );

    expect(result.current.events[0]?.color).toBe(RULE?.color);
    expect(result.current.groupColors?.get(RULE?.path ?? "")).toBe(RULE?.color);
    expect(result.current.scheme.legend).toHaveLength(EVENT_COLOR_RULES.length);
  });

  it("leaves the events and the groups uncolored when colors are off", () => {
    const { result } = renderHook(() =>
      useGroupColorings({
        colors: false,
        events: [EVENT],
        grouping: { facets: [] },
        valuedAttributes: [],
      }),
    );

    expect(result.current.events[0]?.color).toBeNull();
    expect(result.current.groupColors).toBeUndefined();
  });

  it("maps each legend key to its color", () => {
    const { result } = renderHook(() =>
      useGroupColorings({
        colors: true,
        events: [],
        grouping: { facets: [] },
        valuedAttributes: [],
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
      grouping: { facets: [] },
      valuedAttributes: [],
    };
    const { rerender, result } = renderHook(() =>
      useGroupColorings(properties),
    );
    const first = result.current;

    rerender();

    expect(result.current.events).toBe(first.events);
    expect(result.current.groupColors).toBe(first.groupColors);
    expect(result.current.scheme).toBe(first.scheme);
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupColorings({
        colors: true,
        events: [],
        grouping: { facets: [] },
        valuedAttributes: [],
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
