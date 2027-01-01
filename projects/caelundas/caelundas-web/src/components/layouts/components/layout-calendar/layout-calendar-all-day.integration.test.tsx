import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  createMarsEvent,
  FIXTURE_EVENTS,
  type FixtureEvent,
} from "../../../../../testing/calendar/calendar-fixture";
import { BUILDER_WAIT } from "../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../testing/event-filters";
import {
  readLinkSearch,
  renderCalendarRoute,
} from "../../../../../testing/render-route";

import { HOURS_ATTRIBUTE } from "./components/calendar-hour-grid/calendar-hour-grid.constants";

// Grouped by body alone.
const BODY_GROUPING = encodeURIComponent(JSON.stringify({ facets: ["body"] }));

const WEEK = `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`;

// Divided by nothing, its groups opening in the all-day row.
const WHOLE_WEEK = `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${encodeURIComponent(JSON.stringify({ facets: [] }))}`;

// Monday 18:00 to Thursday 06:00: it runs through Tuesday and Wednesday.
const LONG = createMarsEvent(
  "Long",
  "2026-03-02T23:00:00.000Z",
  "2026-03-05T11:00:00.000Z",
);
// Monday 18:00 to Wednesday 23:00: its last day is Wednesday, so it runs through Tuesday alone.
const BEFORE_MIDNIGHT = createMarsEvent(
  "Before Midnight",
  "2026-03-02T23:00:00.000Z",
  "2026-03-05T04:00:00.000Z",
);
// Tuesday 22:00 to Wednesday 02:00: it runs through no day.
const PAST_MIDNIGHT = createMarsEvent(
  "Late",
  "2026-03-04T03:00:00.000Z",
  "2026-03-04T07:00:00.000Z",
);

/** An hour-grid event as read: its edge, and a label naming it. */
function named(name: string, edge?: string): unknown[] {
  return [edge, expect.stringContaining(name)];
}

/** What the all-day row lists in each column, Sunday first: the names of its events. */
function readAllDayEvents(): (null | string)[][] {
  return readColumns().map((column) =>
    within(column)
      .queryAllByTestId("calendar-event-pill")
      .map((pill) => pill.textContent),
  );
}

/** The day and groups each column of the hours is named for. */
function readColumnNames(): (string | undefined)[] {
  return [
    ...document.querySelectorAll('[data-slot="event-calendar-day-column"]'),
  ].map((column) => column.ariaLabel?.replace(", March 2026", ""));
}

/** The all-day row's columns, Sunday first. */
function readColumns(): HTMLElement[] {
  return [
    ...document.querySelectorAll<HTMLElement>(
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
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("divides each day by its events' groups, and lists in each column what runs through the day", async () => {
    await renderCalendarRoute(WEEK, {
      api: {
        events: [
          LONG,
          BEFORE_MIDNIGHT,
          PAST_MIDNIGHT,
          { ...LONG, attributeIds: ["body-venus"], id: "venus", name: "Venus" },
        ],
      },
    });

    await waitFor(() => {
      expect(readAllDayEvents()).toStrictEqual([
        // Sunday has no event, and Monday and Thursday an end of each.
        [],
        [],
        [],
        [expect.stringContaining("Venus")],
        [
          expect.stringContaining("Before Midnight"),
          expect.stringContaining("Long"),
        ],
        [expect.stringContaining("Venus")],
        [expect.stringContaining("Long")],
        [],
        [],
      ]);
    }, BUILDER_WAIT);

    expect(readColumnNames()).toStrictEqual([
      "Sun 1",
      "Mon 2, Venus",
      "Mon 2, Mars",
      "Tue 3, Venus",
      "Tue 3, Mars",
      "Wed 4, Venus",
      "Wed 4, Mars",
      "Thu 5, Venus",
      "Thu 5, Mars",
    ]);
  });

  it("draws an event through the whole week once, in the All week row, and lists it there when opened", async () => {
    // Friday 27 February to Tuesday 10 March.
    const whole = createMarsEvent(
      "Whole",
      "2026-02-27T17:00:00.000Z",
      "2026-03-10T16:00:00.000Z",
    );

    await renderCalendarRoute(WEEK, { api: { events: [whole] } });

    const week = await screen.findByRole(
      "group",
      { name: "All week" },
      BUILDER_WAIT,
    );

    expect(readAllDayEvents().flat()).toStrictEqual([]);

    fireEvent.click(
      await within(week).findByRole(
        "button",
        { name: "Mars, 1 events" },
        BUILDER_WAIT,
      ),
    );

    await waitFor(() => {
      expect(
        within(week)
          .getAllByTestId("calendar-event-pill")
          .map((event) => event.textContent),
      ).toStrictEqual([expect.stringContaining("Whole")]);
    }, BUILDER_WAIT);
  });

  it("shows the days scrolled to, the weeks around them read already", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1022);

    await renderCalendarRoute(WEEK, {
      api: {
        events: [
          LONG,
          createMarsEvent(
            "Later",
            "2026-03-11T15:00:00.000Z",
            "2026-03-11T16:00:00.000Z",
          ),
        ],
      },
    });
    await screen.findAllByText(/Long/u, undefined, BUILDER_WAIT);

    const api = readServedApi();

    await api.settle();

    const hours = document.querySelector<HTMLElement>(`[${HOURS_ATTRIBUTE}]`);

    if (hours === null) throw new Error("Expected the hours");

    // A week on: each day is a seventh of the page.
    hours.scrollLeft += 1022;
    fireEvent.scroll(hours);

    await expect(
      screen.findByText(/Later/u, undefined, BUILDER_WAIT),
    ).resolves.toBeDefined();
    await waitFor(() => {
      expect(readLinkSearch()).toMatchObject({
        filtering: {
          rules: [{ field: "date", values: ["2026-03-08", "2026-03-14"] }],
        },
      });
    }, BUILDER_WAIT);
  });

  it("opens an hour-grid block of a whole day without reading", async () => {
    const busy = createBusyEvents("2026-03-04T14:00:00.000Z", 5).map(
      (event): FixtureEvent => ({
        ...event,
        attributeIds: ["body-mars"],
      }),
    );

    await renderCalendarRoute(WHOLE_WEEK, {
      api: { events: [...FIXTURE_EVENTS, ...busy] },
    });

    const [label] = await screen.findAllByTestId(
      "calendar-group-block-label",
      undefined,
      BUILDER_WAIT,
    );
    const api = readServedApi();

    await api.settle();

    const callsBefore = api.requests.calendarEvents.length;

    fireEvent.click(label ?? document.body);

    await waitFor(() => {
      expect(screen.getAllByTestId("event-group-calendar-block")).toHaveLength(
        1,
      );
      expect(screen.getByTestId("calendar-group-block-body")).toBeDefined();
    }, BUILDER_WAIT);

    await api.settle();

    expect(api.requests.calendarEvents).toHaveLength(callsBefore);
  });

  it("draws an event crossing midnight as its end days' blocks, never beside itself", async () => {
    const events: FixtureEvent[] = [
      // Saturday 22:00 to Sunday 02:00: only its last day is shown.
      createMarsEvent(
        "Eve",
        "2026-03-01T03:00:00.000Z",
        "2026-03-01T07:00:00.000Z",
      ),
      // Monday 22:00 to Tuesday 02:00: shorter than a day.
      createMarsEvent(
        "Night",
        "2026-03-03T03:00:00.000Z",
        "2026-03-03T07:00:00.000Z",
      ),
      // Monday 18:00 to Thursday 06:00: longer than a day.
      { ...LONG, attributeIds: ["body-mercury"] },
      // Monday 22:00 to Tuesday 00:00: its only day is Monday.
      {
        ...createMarsEvent(
          "Dusk",
          "2026-03-03T03:00:00.000Z",
          "2026-03-03T05:00:00.000Z",
        ),
        attributeIds: ["body-venus"],
      },
      // Saturday 22:00 to Sunday 01:00: only its first day is shown.
      createMarsEvent(
        "Late",
        "2026-03-08T03:00:00.000Z",
        "2026-03-08T06:00:00.000Z",
      ),
    ];

    await renderCalendarRoute(WHOLE_WEEK, { api: { events } });

    await waitFor(() => {
      expect(readGridDays()).toStrictEqual([
        [named("Eve", "end")],
        [named("Long", "start"), named("Dusk"), named("Night", "start")],
        [named("Night", "end")],
        [],
        [named("Long", "end")],
        [],
        [named("Late", "start")],
      ]);
    }, BUILDER_WAIT);
  });
});
