import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../../../testing/api/query-client";
import {
  readCalendarEventsDays,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_EVENTS } from "../../../../../../../testing/calendar/calendar-fixture";
import {
  dateRule,
  excludingRule,
} from "../../../../../../../testing/event-filters";

import { useEventCount } from "./use-event-count";

import type { CalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import type {
  UseEventCountProperties,
  UseEventCountResult,
} from "./use-event-count.types";

const MARCH = dateRule("2026-03-01", "2026-03-31");

/** Counts the link's events over an API holding the first `held` of the fixture's. */
function count(
  link: UseEventCountProperties,
  held = FIXTURE_EVENTS.length,
): { api: CalendarApi; result: { current: UseEventCountResult } } {
  const api = serveCalendarApi({ events: FIXTURE_EVENTS.slice(0, held) });
  const { result } = renderHook(() => useEventCount(link), {
    wrapper: createQueryWrapper(),
  });

  return { api, result };
}

describe(useEventCount, () => {
  it("returns its result", async () => {
    serveCalendarApi();

    const { result } = renderHook(() => useEventCount({ layout: "table" }), {
      wrapper: createQueryWrapper(),
    });

    // Uncounted, it names no number.
    expect(result.current).toStrictEqual({ showLabel: "Show events" });

    await waitFor(() => {
      expect(result.current.showLabel).toMatch(/^Show \d+ events?$/u);
    });
  });

  it.each([
    [0, "Show 0 events"],
    [1, "Show 1 event"],
    [2, "Show 2 events"],
  ])("words a count of %i as %s", async (held, label) => {
    const { result } = count(
      { filtering: { rules: [MARCH] }, layout: "table" },
      held,
    );

    await waitFor(() => {
      expect(result.current.showLabel).toBe(label);
    });
  });

  it("counts the shown days' events that match the filters, in one read of any layout", async () => {
    const { api, result } = count({
      filtering: {
        rules: [MARCH, excludingRule("body", "IS", ["body-mars"])],
      },
      layout: "charts",
    });

    await waitFor(() => {
      expect(result.current.showLabel).toMatch(/^Show \d+ events?$/u);
    });

    const [call] = api.requests.calendarEvents;

    expect(api.requests.calendarEvents).toHaveLength(1);
    expect(readCalendarEventsDays(call?.filtering)).toStrictEqual(MARCH.values);
    expect(call?.filtering).toHaveLength(2);
    expect(call?.pagination).toStrictEqual({ page: 1, size: 1 });
  });

  it("names no number when the count cannot be read", async () => {
    const { api, result } = count({ layout: "table" });

    api.fail("Down");
    await api.settle();

    expect(result.current.showLabel).toBe("Show events");
  });
});
