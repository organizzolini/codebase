import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  readCalendarEventsOpenKeys,
  readServedApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
  type FixtureEvent,
} from "../../../../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  pickCalendarLayout,
} from "../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../testing/render-route";

// Grouped by body alone.
const BODY_GROUPING = encodeURIComponent(JSON.stringify({ facets: ["body"] }));

const WEEK = `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`;

/** An event of Mars, its times New York's, where 05:00 UTC is midnight this week. */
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

// Monday 18:00 to Thursday 06:00: it runs through Tuesday and Wednesday.
const LONG = mars(
  "Long",
  "2026-03-02T23:00:00.000Z",
  "2026-03-05T11:00:00.000Z",
);
// Monday 18:00 to Wednesday 23:00: its last day is Wednesday, so it runs through Tuesday alone.
const BEFORE_MIDNIGHT = mars(
  "Before Midnight",
  "2026-03-02T23:00:00.000Z",
  "2026-03-05T04:00:00.000Z",
);
// Tuesday 22:00 to Wednesday 02:00: it runs through no day.
const PAST_MIDNIGHT = mars(
  "Late",
  "2026-03-04T03:00:00.000Z",
  "2026-03-04T07:00:00.000Z",
);

/** The All week row's pill of a name, once its groups are read. */
async function findWeekPill(name: string): Promise<HTMLElement> {
  return waitFor(
    () =>
      within(screen.getByRole("group", { name: "All week" })).getByRole(
        "button",
        { name },
      ),
    BUILDER_WAIT,
  );
}

/**
 * The reads of an opened group's events or subgroups. A week's starts-or-ends read shares their shape, so its day keys are skipped.
 */
function listOpenReads(): unknown[] {
  return readServedApi().requests.calendarEvents.filter((call) =>
    readCalendarEventsOpenKeys(call.filtering).some(
      (key) => !key.startsWith("day-") && !key.startsWith("end-day-"),
    ),
  );
}

/** An hour-grid event as read: its edge, and a label naming it. */
function named(name: string, edge?: string): unknown[] {
  return [edge, expect.stringContaining(name)];
}

/** Clicks the column's one group pill. */
function pressPill(column: number): void {
  fireEvent.click(
    within(readColumn(column)).getByTestId("calendar-group-pill"),
  );
}

/** One column of the all-day row, Sunday being the first. */
function readColumn(index: number): HTMLElement {
  const column = readColumns()[index];

  if (column === undefined) {
    throw new Error("Expected a column");
  }

  return column;
}

/** What each column's group pills say. */
function readColumnPills(): (null | string)[][] {
  return readColumns().map((column) =>
    within(column)
      .queryAllByTestId("calendar-group-pill")
      .map((pill) => pill.ariaLabel),
  );
}

/** The all-day row's seven columns, Sunday first. */
function readColumns(): HTMLElement[] {
  return [
    ...screen
      .getByTestId("calendar-all-day")
      .querySelectorAll<HTMLElement>(
        '[data-slot="event-calendar-all-day-cell"]',
      ),
  ];
}

/** Each hour-grid day's events, Sunday first: each one's edge and label. */
function readGridDays(): [string | undefined, null | string][][] {
  return [
    ...document.querySelectorAll('[data-slot="event-calendar-day-column"]'),
  ].map((column) =>
    [
      ...column.querySelectorAll<HTMLElement>(
        '[data-testid="calendar-grid-event"]',
      ),
    ].map((event) => [event.dataset["edge"], event.textContent]),
  );
}

// Tested through the `/` route, as the page uses it; each test needs up to 30 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

describe("the week draws the groups and events the API read", () => {
  it("counts an event on the days it runs through alone, and reads no closed group's events", async () => {
    await renderCalendarRoute(WEEK, { api: { events: [LONG, PAST_MIDNIGHT] } });

    await waitFor(() => {
      expect(readColumnPills()).toStrictEqual([
        [],
        [],
        ["Mars, 1 events"],
        ["Mars, 1 events"],
        [],
        [],
        [],
      ]);
    }, BUILDER_WAIT);

    await readServedApi().settle();

    expect(listOpenReads()).toStrictEqual([]);
  });

  it("draws an event through the whole week once, in the All week row, and lists it there when opened", async () => {
    // Friday 27 February to Tuesday 10 March.
    const whole = mars(
      "Whole",
      "2026-02-27T17:00:00.000Z",
      "2026-03-10T16:00:00.000Z",
    );

    await renderCalendarRoute(WEEK, { api: { events: [LONG, whole] } });

    const week = await screen.findByRole(
      "group",
      { name: "All week" },
      BUILDER_WAIT,
    );
    const pill = await within(week).findByRole(
      "button",
      { name: "Mars, 1 events" },
      BUILDER_WAIT,
    );

    expect(readColumnPills()).toStrictEqual([
      [],
      [],
      ["Mars, 1 events"],
      ["Mars, 1 events"],
      [],
      [],
      [],
    ]);

    fireEvent.click(pill);

    await waitFor(() => {
      expect(
        within(screen.getByRole("group", { name: "All week" }))
          .getAllByTestId("calendar-event-pill")
          .map((event) => event.textContent),
      ).toStrictEqual([expect.stringContaining("Whole")]);
    }, BUILDER_WAIT);
  });

  it("opens a pill to placeholders, then the events running through that day alone", async () => {
    await renderCalendarRoute(WEEK, {
      api: { events: [LONG, BEFORE_MIDNIGHT, PAST_MIDNIGHT] },
    });

    await waitFor(() => {
      expect(readColumnPills().slice(2, 4)).toStrictEqual([
        ["Mars, 2 events"],
        ["Mars, 1 events"],
      ]);
    }, BUILDER_WAIT);

    const api = readServedApi();

    await api.settle();

    const held = api.hold("eventPages");

    pressPill(3);
    await held.requested;

    const column = readColumn(3);

    expect(
      within(column).getByTestId("layout-group-placeholder").children,
    ).toHaveLength(1);

    held.release();

    await waitFor(() => {
      expect(
        within(column)
          .getAllByTestId("calendar-event-pill")
          .map((pill) => pill.textContent),
      ).toStrictEqual([expect.stringContaining("Long")]);
    }, BUILDER_WAIT);

    expect(listOpenReads()).toHaveLength(1);

    // Tuesday reads nothing more: its events are among those read.
    pressPill(2);

    await waitFor(() => {
      expect(
        within(readColumn(2)).getAllByTestId("calendar-event-pill"),
      ).toHaveLength(2);
    }, BUILDER_WAIT);

    expect(listOpenReads()).toHaveLength(1);
  });

  it("shows three placeholder pills in each column while the week's groups first load", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );
    await screen.findAllByTestId(
      "calendar-group-pill",
      undefined,
      BUILDER_WAIT,
    );

    const api = readServedApi();

    await api.settle();

    const held = api.hold("groupPages");

    await pickCalendarLayout("Week");
    await held.requested;

    await waitFor(() => {
      expect(
        readColumns().map(
          (column) =>
            within(column).queryByTestId("layout-group-placeholder")?.children
              .length,
        ),
      ).toStrictEqual([3, 3, 3, 3, 3, 3, 3]);
    }, BUILDER_WAIT);

    held.release();

    await waitFor(() => {
      expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
    }, BUILDER_WAIT);
    await findWeekPill("Mercury, 1 events");
  });

  it("opens an hour-grid block without reading, and reads no group open only in one", async () => {
    const busy = createBusyEvents("2026-03-04T14:00:00.000Z", 5).map(
      (event): FixtureEvent => ({
        ...event,
        attributeIds: ["body-mars"],
      }),
    );

    await renderCalendarRoute(WEEK, {
      api: { events: [...FIXTURE_EVENTS, ...busy] },
    });

    const [label] = await screen.findAllByTestId(
      "calendar-group-block-label",
      undefined,
      BUILDER_WAIT,
    );

    await findWeekPill("Mercury, 1 events");

    const api = readServedApi();

    await api.settle();

    const callsBefore = api.requests.calendarEvents.length;

    fireEvent.click(label ?? document.body);

    await waitFor(() => {
      expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(5);
    }, BUILDER_WAIT);

    await api.settle();

    expect(api.requests.calendarEvents).toHaveLength(callsBefore);
  });

  it("draws an event crossing midnight as its end days' blocks, never beside itself", async () => {
    const events: FixtureEvent[] = [
      // Saturday 22:00 to Sunday 02:00: only its last day is shown.
      mars("Eve", "2026-03-01T03:00:00.000Z", "2026-03-01T07:00:00.000Z"),
      // Monday 22:00 to Tuesday 02:00: shorter than a day.
      mars("Night", "2026-03-03T03:00:00.000Z", "2026-03-03T07:00:00.000Z"),
      // Monday 18:00 to Thursday 06:00: longer than a day.
      { ...LONG, attributeIds: ["body-mercury"] },
      // Monday 22:00 to Tuesday 00:00: its only day is Monday.
      {
        ...mars("Dusk", "2026-03-03T03:00:00.000Z", "2026-03-03T05:00:00.000Z"),
        attributeIds: ["body-venus"],
      },
      // Saturday 22:00 to Sunday 01:00: only its first day is shown.
      mars("Late", "2026-03-08T03:00:00.000Z", "2026-03-08T06:00:00.000Z"),
    ];

    await renderCalendarRoute(WEEK, { api: { events } });

    await waitFor(() => {
      expect(readGridDays()).toStrictEqual([
        [named("Eve", "end")],
        [named("Long", "start"), named("Night", "start"), named("Dusk")],
        [named("Night", "end")],
        [],
        [named("Long", "end")],
        [],
        [named("Late", "start")],
      ]);
    }, BUILDER_WAIT);
  });
});
