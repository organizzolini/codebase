import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../../../testing/api/query-client";
import {
  readCalendarEventsDays,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createMarsEvent } from "../../../../../../../testing/calendar/calendar-fixture";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { useNearWeeks } from "./use-near-weeks";

import type { UseNearWeeksProperties } from "./use-near-weeks.types";

const PROPERTIES: UseNearWeeksProperties = {
  anchor: new Date("2026-03-04T12:00:00.000Z"),
  events: [],
  layout: "calendar-week",
};
const WEEKS = ["2026-02-22", "2026-03-01", "2026-03-08"];
const LAST = createMarsEvent(
  "Last",
  "2026-02-25T12:00:00.000Z",
  "2026-02-25T13:00:00.000Z",
);
const NEXT = createMarsEvent(
  "Next",
  "2026-03-10T12:00:00.000Z",
  "2026-03-10T13:00:00.000Z",
);

function setup(change: Partial<UseNearWeeksProperties> = {}): {
  current: ReturnType<typeof useNearWeeks>;
} {
  return renderHook(() => useNearWeeks({ ...PROPERTIES, ...change }), {
    wrapper: createQueryWrapper(),
  }).result;
}

describe(useNearWeeks, () => {
  it("returns its result", () => {
    serveCalendarApi({ events: [] });

    const { result } = renderHook(() => useNearWeeks(PROPERTIES), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      days: ["2026-02-22", "2026-03-14"],
      error: null,
      events: [],
      pending: new Set(WEEKS),
      retry: expect.any(Function),
    });
  });

  it("reads the week and the one on either side, sorted and colored as the loaded events are", async () => {
    const api = serveCalendarApi({ events: [NEXT, LAST] });
    const shown = createRecord("shown", "2026-03-04T10:00:00Z");
    const sort = [{ field: "name", order: "DESCENDING" as const }];
    const result = setup({ colorOf: () => "red", events: [shown], sort });

    await waitFor(() => {
      expect(result.current.pending.has("2026-03-08")).toBe(false);
      expect(result.current.events).toHaveLength(3);
    });

    expect(
      result.current.events.map(({ color, name }) => [name, color]),
    ).toStrictEqual([
      ["shown", null],
      ["Last", "red"],
      ["Next", "red"],
    ]);
    expect(
      api.requests.calendarEvents.map(
        ({ filtering }) => readCalendarEventsDays(filtering)?.[0],
      ),
    ).toStrictEqual(WEEKS);
    expect(api.requests.calendarEvents[0]?.sorting).toStrictEqual(sort);
  });

  it("holds an event of two weeks once", async () => {
    serveCalendarApi({
      events: [
        createMarsEvent(
          "Long",
          "2026-02-25T12:00:00.000Z",
          "2026-03-10T13:00:00.000Z",
        ),
      ],
    });

    const result = setup();

    await waitFor(() => {
      expect(result.current.events).toHaveLength(1);
    });
  });

  it("reads nothing for the month, whose events its groups read", async () => {
    const api = serveCalendarApi({ events: [NEXT] });
    const result = setup({ layout: "calendar-month" });

    await api.settle();

    expect(api.requests.calendarEvents).toHaveLength(0);
    expect(result.current.events).toBe(PROPERTIES.events);
  });

  it("gives why a week could not be read, and reads it again when asked", async () => {
    const api = serveCalendarApi({ events: [NEXT] });

    api.fail("blip");

    const result = setup();

    await waitFor(() => {
      expect(result.current.error?.message).toContain("blip");
      // Nothing more comes for a week that failed.
      expect(result.current.pending.has("2026-03-08")).toBe(false);
    });

    api.recover();
    result.current.retry();

    await waitFor(() => {
      expect(result.current.error).toBeNull();
      expect(result.current.events).toHaveLength(1);
    });
  });
});
