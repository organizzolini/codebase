import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  readServedApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_WAIT,
  pickCalendarLayout,
} from "../../../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";

// Grouped by body alone.
const BODY_GROUPING = encodeURIComponent(JSON.stringify({ levels: ["body"] }));

const MONTH = `/?layout=calendar-month&${dateParameter("2026-12-08")}&grouping=${BODY_GROUPING}`;

/** An event of Mars, its times New York's, where 05:00 UTC is midnight in December. */
function mars(name: string, start: string, end: string): FixtureEvent {
  return {
    attributeIds: ["body-mars"],
    end,
    id: `event-${name}`,
    name,
    note: name,
    start,
    timezone: "America/New_York",
  };
}

// December 2026: Sunday, November 29th to Saturday, January 2nd are drawn.
const EVENTS: FixtureEvent[] = [
  // Every day of the month, ending before midnight on its last.
  mars("Month", "2026-12-01T05:00:00.000Z", "2027-01-01T04:00:00.000Z"),
  // Sunday the 6th to Saturday the 12th.
  mars("Week", "2026-12-06T06:00:00.000Z", "2026-12-12T23:00:00.000Z"),
  // The 8th and 9th alone.
  mars("Pair", "2026-12-08T15:00:00.000Z", "2026-12-09T15:00:00.000Z"),
  // Through the month from outside it on both sides.
  mars("Across", "2026-11-20T15:00:00.000Z", "2027-01-10T15:00:00.000Z"),
];

/** The bars of a kind, top to bottom. */
function readBars(kind: "month" | "week"): HTMLElement[] {
  return screen.queryAllByTestId(`calendar-all-${kind}-bar`);
}

/** A day's cell, once drawn. */
function readCell(day: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-day="${day}"]`);
}

/** The names of the events listed in an element. */
function readListed(element: HTMLElement | null | undefined): string[] {
  if (element === null || element === undefined) {
    return [];
  }

  return within(element)
    .queryAllByTestId("calendar-event-pill")
    .map((pill) => pill.textContent);
}

/** What an element's group pills say. */
function readPills(element: HTMLElement | null | undefined): (null | string)[] {
  if (element === null || element === undefined) {
    return [];
  }

  return within(element)
    .queryAllByTestId("calendar-group-pill")
    .map((pill) => pill.ariaLabel);
}

/** The bar of the week holding a day. */
function readWeekBar(day: string): HTMLElement | null {
  return (
    readCell(day)
      ?.closest('[data-slot="event-calendar-month-week"]')
      ?.querySelector<HTMLElement>('[data-testid="calendar-all-week-bar"]') ??
    null
  );
}

// Tested through the `/` route, as the page uses it; each test needs up to 30 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

describe("the month's bars draw the groups the API counted", () => {
  it("counts each event once: in the month's bar, a week's bar, or a day", async () => {
    await renderCalendarRoute(MONTH, { api: { events: EVENTS } });

    // The month's bar spans the drawn grid, which only one event runs through.
    await waitFor(() => {
      expect(readPills(readBars("month")[0])).toStrictEqual(["Mars, 1 events"]);
      expect(readPills(readWeekBar("2026-12-06"))).toStrictEqual([
        "Mars, 2 events",
      ]);
      expect(readPills(readCell("2026-12-08"))).toStrictEqual([
        "Mars, 1 events",
      ]);
    }, BUILDER_WAIT);

    // The month's event runs through the three weeks it fills.
    expect(readBars("week")).toHaveLength(3);
    expect(readPills(readCell("2026-12-01"))).toStrictEqual(["Mars, 1 events"]);
    expect(readPills(readCell("2026-11-30"))).toStrictEqual([]);
    expect(readPills(readCell("2027-01-01"))).toStrictEqual([]);
  });

  it("reads its groups, their days' and bars' counts, and no events, while every group is closed", async () => {
    await renderCalendarRoute(MONTH, { api: { events: EVENTS } });

    await waitFor(() => {
      expect(readPills(readBars("month")[0])).toStrictEqual(["Mars, 1 events"]);
    }, BUILDER_WAIT);

    const api = readServedApi();

    await api.settle();

    const reads = api.requests.calendarEvents.filter(
      (call) => !isCalendarEventsDatasetCall(call),
    );

    expect(
      reads.filter((call) => isCalendarEventsEventPageCall(call)),
    ).toStrictEqual([]);
    // The groups, then the grid and its five weeks, then their days.
    expect(reads.map((call) => call.grouping)).toStrictEqual([
      ...Array.from({ length: 7 }, () => [["body"]]),
      [["body"], ["day"]],
      [["body"], ["end-day"]],
    ]);
  });

  it("lists in an open bar only the events that run through its span, a week's leaving out the month's", async () => {
    await renderCalendarRoute(MONTH, { api: { events: EVENTS } });

    await waitFor(() => {
      expect(readPills(readWeekBar("2026-12-06"))).toStrictEqual([
        "Mars, 2 events",
      ]);
    }, BUILDER_WAIT);

    const api = readServedApi();

    await api.settle();

    const held = api.hold("eventPages");

    fireEvent.click(
      within(readBars("month")[0] ?? document.body).getByTestId(
        "calendar-group-pill",
      ),
    );
    await held.requested;

    expect(
      within(readBars("month")[0] ?? document.body).getByTestId(
        "layout-group-placeholder",
      ).children,
    ).toHaveLength(1);

    held.release();

    await waitFor(() => {
      expect(readListed(readBars("month")[0])).toStrictEqual([
        expect.stringContaining("Across"),
      ]);
    }, BUILDER_WAIT);

    // The week's bar reads nothing more: its event is among those read.
    fireEvent.click(
      within(readWeekBar("2026-12-06") ?? document.body).getByTestId(
        "calendar-group-pill",
      ),
    );

    await waitFor(() => {
      expect(readListed(readWeekBar("2026-12-06"))).toStrictEqual([
        expect.stringContaining("Month"),
        expect.stringContaining("Week"),
      ]);
    }, BUILDER_WAIT);

    expect(
      api.requests.calendarEvents.filter((call) =>
        isCalendarEventsEventPageCall(call),
      ),
    ).toHaveLength(1);
  });

  it("shows three placeholder pills in each bar while the month's groups first load, and drops an empty bar", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-12-08")}&grouping=${BODY_GROUPING}`,
      {
        api: { events: EVENTS },
      },
    );
    await screen.findAllByTestId(
      "calendar-group-pill",
      undefined,
      BUILDER_WAIT,
    );

    const api = readServedApi();

    await api.settle();

    const held = api.hold("groupPages");

    await pickCalendarLayout("Month");
    await held.requested;

    await waitFor(() => {
      expect(
        [...readBars("month"), ...readBars("week")].map(
          (bar) =>
            within(bar).queryByTestId("layout-group-placeholder")?.children
              .length,
        ),
      ).toStrictEqual([3, 3, 3, 3, 3, 3]);
    }, BUILDER_WAIT);

    held.release();

    await waitFor(() => {
      expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
      expect(readBars("week")).toHaveLength(3);
    }, BUILDER_WAIT);
  });
});
