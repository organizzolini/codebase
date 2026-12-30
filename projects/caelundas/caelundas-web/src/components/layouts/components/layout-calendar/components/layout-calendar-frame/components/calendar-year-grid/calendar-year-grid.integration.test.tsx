import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  readServedApi,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_WAIT,
  pickCalendarLayout,
} from "../../../../../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../../../../../testing/render-route";

import type { FixtureEvent } from "../../../../../../../../../testing/calendar/calendar-fixture";

// Grouped by body alone.
const BODY_GROUPING = encodeURIComponent(JSON.stringify({ facets: ["body"] }));

const YEAR = `/?layout=calendar-year&${dateParameter("2026-05-08")}&grouping=${BODY_GROUPING}`;

/** An event of Mars, its times New York's. */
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

const EVENTS: FixtureEvent[] = [
  mars("Year", "2025-11-20T15:00:00.000Z", "2027-01-10T15:00:00.000Z"),
  mars("Half", "2025-12-20T15:00:00.000Z", "2026-08-10T15:00:00.000Z"),
  mars("Quarter", "2026-09-20T15:00:00.000Z", "2027-01-05T15:00:00.000Z"),
  // The whole of May, which stays in May.
  mars("Month", "2026-05-01T04:00:00.000Z", "2026-06-01T03:00:00.000Z"),
  // Across a month's end, so in both.
  mars("Across", "2026-05-30T15:00:00.000Z", "2026-06-02T15:00:00.000Z"),
  mars("Day", "2026-02-03T15:00:00.000Z", "2026-02-03T18:00:00.000Z"),
];

/** Opens a place's one group. */
function openGroup(name: string): void {
  fireEvent.click(within(readPlace(name)).getByTestId("calendar-group-pill"));
}

/** Every bar and month that draws a group, with what its pills say. */
function readDrawn(): (null | string)[][] {
  return [
    ...document.querySelectorAll<HTMLElement>(
      "[data-testid=calendar-year-grid] :is([role=row][aria-label], [data-month])",
    ),
  ]
    .map((place) => [
      place.dataset["month"] ?? place.ariaLabel,
      ...within(place)
        .queryAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ])
    .filter((place) => place.length > 1);
}

/** The first and last day of each event read's first date rule. */
function readEventDays(): unknown[] {
  return readServedApi()
    .requests.calendarEvents.filter(
      (call) =>
        !isCalendarEventsDatasetCall(call) &&
        isCalendarEventsEventPageCall(call),
    )
    .map((call) => [call.filtering ?? []].flat()[0]?.values);
}

/** The names of the events a place lists. */
function readListed(name: string): (null | string)[] {
  return within(readPlace(name))
    .queryAllByTestId("calendar-event-pill")
    .map((pill) => pill.textContent);
}

/** A bar or month, once drawn. */
function readPlace(name: string): HTMLElement {
  const place = document.querySelector<HTMLElement>(
    `[data-month="${name}"], [role="row"][aria-label="${name}"]`,
  );

  if (place === null) {
    throw new Error(`No bar or month named ${name}`);
  }

  return place;
}

// Tested through the `/` route, as the page uses it; each test needs up to 30 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

describe("the year draws the groups the API counted", () => {
  it("counts each event in its widest bar, or in every month it is in, and reads no events", async () => {
    await renderCalendarRoute(YEAR, { api: { events: EVENTS } });

    await waitFor(() => {
      expect(readDrawn()).toStrictEqual([
        ["2026", "Mars, 1 events"],
        ["H1", "Mars, 1 events"],
        ["2026-02", "Mars, 1 events"],
        ["2026-05", "Mars, 2 events"],
        ["2026-06", "Mars, 1 events"],
        ["2026-07", "Mars, 1 events"],
        ["2026-08", "Mars, 1 events"],
        ["2026-09", "Mars, 1 events"],
        ["Q4", "Mars, 1 events"],
      ]);
    }, BUILDER_WAIT);

    expect(readEventDays()).toStrictEqual([]);
  });

  it("opens a group in one month alone, reading only that month's events", async () => {
    await renderCalendarRoute(YEAR, { api: { events: EVENTS } });
    await waitFor(() => {
      expect(readDrawn()).toHaveLength(9);
    }, BUILDER_WAIT);

    openGroup("2026-05");

    await waitFor(() => {
      expect(readListed("2026-05")).toStrictEqual([
        expect.stringContaining("Month"),
        expect.stringContaining("Across"),
      ]);
    }, BUILDER_WAIT);

    expect(readListed("2026-06")).toStrictEqual([]);
    expect(readEventDays()).toStrictEqual([["2026-05-01", "2026-05-31"]]);
  });

  it("opens a group in a bar, reading only what runs through its span", async () => {
    await renderCalendarRoute(YEAR, { api: { events: EVENTS } });
    await waitFor(() => {
      expect(readDrawn()).toHaveLength(9);
    }, BUILDER_WAIT);

    openGroup("H1");

    await waitFor(() => {
      expect(readListed("H1")).toStrictEqual([expect.stringContaining("Half")]);
    }, BUILDER_WAIT);

    expect(readEventDays()).toStrictEqual([["2026-01-01", "2026-06-30"]]);
  });

  it("reads the events of a month's group the link holds open with the page", async () => {
    const open = encodeURIComponent(JSON.stringify(["2026-02/0:body-mars"]));

    await renderCalendarRoute(`${YEAR}&open=${open}`, {
      api: { events: EVENTS },
    });

    await waitFor(() => {
      expect(readListed("2026-02")).toStrictEqual([
        expect.stringContaining("Day"),
      ]);
    }, BUILDER_WAIT);

    expect(readEventDays()).toStrictEqual([["2026-02-01", "2026-02-28"]]);
  });

  it("is picked beside the month, opens a month from its menu, and steps whole years", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-05-08")}&grouping=${BODY_GROUPING}`,
      { api: { events: EVENTS } },
    );
    await pickCalendarLayout("Year");
    await screen.findByRole("grid", { name: "2026" }, BUILDER_WAIT);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByRole("grid", { name: "2027" }, BUILDER_WAIT);

    fireEvent.contextMenu(screen.getByRole("button", { name: /^March 2027/u }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Open month" }),
    );

    await expect(
      screen.findByRole("grid", { name: "March 2027" }, BUILDER_WAIT),
    ).resolves.toBeDefined();
  });
});
