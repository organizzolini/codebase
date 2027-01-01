import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { useEventCalendarEvents } from "./use-event-calendar-events";

import type {
  UseEventCalendarEventsProperties,
  UseEventCalendarEventsResult,
} from "./use-event-calendar-events.types";

const SHORT = createRecord(
  "short",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);
const LONG = createRecord(
  "long",
  "2026-03-02T08:00:00Z",
  "2026-03-06T08:00:00Z",
);
const EVENTS = [SHORT, LONG];

function read(
  layout: UseEventCalendarEventsProperties["layout"],
): UseEventCalendarEventsResult {
  return renderHook(() =>
    useEventCalendarEvents({
      days: ["2026-03-01", "2026-03-07"],
      events: EVENTS,
      layout,
      timeZone: "UTC",
    }),
  ).result.current;
}

describe(useEventCalendarEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useEventCalendarEvents({
        days: ["2026-03-01", "2026-03-07"],
        events: [],
        layout: "calendar-week",
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({ blocks: [], origins: new Map() });
  });

  it("gives an event of one day, and a long one's ends holding the event", () => {
    const { blocks, origins } = read("calendar-week");

    expect(blocks.map(({ data }) => data)).toStrictEqual([SHORT, LONG, LONG]);
    expect([...origins.values()]).toStrictEqual([LONG, LONG]);
  });

  it("gives nothing in a layout with no hours", () => {
    expect(read("calendar-month").blocks).toStrictEqual([]);
  });
});
