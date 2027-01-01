import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsEventPageCall,
  isCalendarEventsGroupCall,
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
  findDayCell,
  findFacetName,
} from "../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../testing/event-filters";
import {
  readOpenLink,
  renderCalendarRoute,
} from "../../../../../testing/render-route";

// Grouped by body alone: Mercury, Venus and Mars, in rank order, hold events on the fourth of March.
const BODY_GROUPING = encodeURIComponent(JSON.stringify({ facets: ["body"] }));

// No facet, which leaves each day whole.
const NO_GROUPING = encodeURIComponent(JSON.stringify({ facets: [] }));

// The first of a list the test has already waited for.
function first(elements: readonly HTMLElement[]): HTMLElement {
  const [element] = elements;

  if (element === undefined) {
    throw new Error("Expected an element");
  }

  return element;
}

// The groups a link holds open: none starts open, so a test names the ones it draws.
function openGroups(...ids: string[]): string {
  return ids.length === 0
    ? ""
    : `&open=${encodeURIComponent(JSON.stringify(ids))}`;
}

/**
 * Picks an action of the Body facet's menu in the Group strip.
 */
async function pickBodyAction(name: string): Promise<void> {
  fireEvent.click(await findFacetName("Body"));
  fireEvent.click(await screen.findByRole("menuitem", { name }, BUILDER_WAIT));
}

/**
 * The groups a facet's row heads the days' columns with.
 */
function readHeadings(facet: string): (null | string)[] {
  return within(screen.getByRole("group", { name: facet }))
    .queryAllByTestId("calendar-group-heading")
    .map((heading) => heading.textContent)
    .filter((text) => text !== "");
}

/**
 * Whether each group pill on the page is open, once.
 */
function readOpenStates(): Set<null | string> {
  return new Set(
    [
      ...document.querySelectorAll(
        "[data-testid=calendar-group-pill][aria-expanded], [data-testid=calendar-period-button] [aria-expanded]",
      ),
    ].map((opener) => opener.getAttribute("aria-expanded")),
  );
}

/**
 * What a cell's group pills say, in order.
 */
function readPills(cell: HTMLElement): (null | string)[] {
  return within(cell)
    .queryAllByTestId("calendar-group-pill")
    .map((pill) => pill.ariaLabel);
}

// Tested through the `/` route, as the page uses it; each test needs up to 30 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

describe("calendar layouts read their groups one facet at a time", () => {
  it("draws a month's day as pills with that day's counts and no events, reading no flat page and no whole tree", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    const cell = await findDayCell("2026-03-04");

    await waitFor(() => {
      expect(readPills(cell)).toStrictEqual([
        "Venus, 1 events",
        "Mars, 1 events",
      ]);
    }, BUILDER_WAIT);

    expect(within(cell).queryAllByTestId("calendar-event-pill")).toHaveLength(
      0,
    );

    const { calendarEvents } = readServedApi().requests;

    expect(
      calendarEvents.filter((call) => isCalendarEventsEventPageCall(call)),
    ).toHaveLength(0);
    expect(calendarEvents.map(({ grouping }) => grouping)).toContainEqual([
      ["body"],
    ]);
  });

  it("counts a day's events alone in a group that runs over several", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    // Mercury's retrograde runs from February to March 20th, so it counts on every day of the week it ends in.
    const early = await findDayCell("2026-03-16");
    const late = await findDayCell("2026-03-18");

    expect(readPills(early)).toStrictEqual(["Mercury, 1 events"]);
    expect(readPills(late)).toStrictEqual(["Mercury, 1 events"]);
  });

  it("draws an open group's events that run through a week in its band, and the others on the day stay pills", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}${openGroups("/0:body-mercury")}`,
    );

    await waitFor(() => {
      expect(
        screen.getAllByTestId("calendar-all-week-bar").length,
      ).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    const first = await findDayCell("2026-03-04");

    // The retrograde runs through the whole week, so the band draws it, and not the day.
    expect(within(first).queryByRole("button", { name: /Mercury/ })).toBeNull();

    const busy = first;

    expect(readPills(busy)).toContain("Mars, 1 events");
    expect(readPills(busy)).toContain("Venus, 1 events");
    expect(
      readServedApi().requests.calendarEvents.some(
        (call) =>
          call.grouping === undefined &&
          readCalendarEventsOpenKeys(call.filtering).includes("body-mercury"),
      ),
    ).toBe(true);
  });

  it("opens a group when its pill is pressed, in its own day alone", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    const early = await findDayCell("2026-03-16");
    const late = await findDayCell("2026-03-18");

    fireEvent.click(
      within(early).getByRole("button", { name: "Mercury, 1 events" }),
    );

    await waitFor(() => {
      expect(within(early).getAllByTestId("calendar-event-pill")).toHaveLength(
        1,
      );
    }, BUILDER_WAIT);

    expect(within(late).queryAllByTestId("calendar-event-pill")).toHaveLength(
      0,
    );

    // A shared link opens that day's group again, and no other's.
    await waitFor(() => {
      expect(readOpenLink()).toStrictEqual(["2026-03-16/0:body-mercury"]);
    });
  });

  it("offers a Retry when an opened group's events could not be read, and Retry draws them", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    const early = await findDayCell("2026-03-16");

    readServedApi().fail("blip");
    fireEvent.click(
      within(early).getByRole("button", { name: "Mercury, 1 events" }),
    );
    await screen.findByText(
      /Some of the calendar could not be loaded: .*blip/u,
    );
    readServedApi().recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await waitFor(() => {
      expect(within(early).getAllByTestId("calendar-event-pill")).toHaveLength(
        1,
      );
    }, BUILDER_WAIT);
  });

  it("opens a pill to the next facet's groups, reading them for the days shown", async () => {
    const nested = encodeURIComponent(
      JSON.stringify({ facets: ["simple-aspect", "body"] }),
    );

    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${nested}${openGroups("/0:simple-aspect-conjunction")}`,
    );

    const cell = await findDayCell("2026-03-04");

    await waitFor(() => {
      expect(
        within(cell).getAllByTestId("calendar-group-card").length,
      ).toBeGreaterThan(1);
    }, BUILDER_WAIT);

    expect(
      readServedApi().requests.calendarEvents.filter((call) =>
        readCalendarEventsOpenKeys(call.filtering).includes(
          "simple-aspect-conjunction",
        ),
      ),
    ).not.toHaveLength(0);
  });

  it("draws a week's rows from its events, reading no groups", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    await waitFor(() => {
      expect(
        screen.getAllByTestId("calendar-group-pill").length,
      ).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    const { calendarEvents } = readServedApi().requests;

    expect(
      calendarEvents.filter((call) => isCalendarEventsEventPageCall(call))
        .length,
    ).toBeGreaterThan(0);
    expect(
      calendarEvents.filter((call) => isCalendarEventsGroupCall(call)),
    ).toHaveLength(0);
  });

  it("draws a week's timed event in the column of each of its groups", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
    );

    // The week of the fourth holds one timed event: the conjunction, which starts at 15:20 UTC.
    await waitFor(() => {
      expect(
        [
          ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
        ].map((box) => box.textContent),
      ).toStrictEqual([
        expect.stringContaining("Mars Conjunct Venus"),
        expect.stringContaining("Mars Conjunct Venus"),
      ]);
    }, BUILDER_WAIT);
  });

  describe("the month's bands", () => {
    it("draws the week bands with every group closed, and leaves their events out of the days' counts", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
      );

      // Mercury's retrograde fills the weeks of the first and the eighth, then ends within the third.
      await waitFor(() => {
        expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(2);
      }, BUILDER_WAIT);

      const [band] = screen.getAllByTestId("calendar-all-week-bar");

      expect(readPills(first(band === undefined ? [] : [band]))).toStrictEqual([
        "Mercury, 1 events",
      ]);
      expect(readPills(await findDayCell("2026-03-04"))).toStrictEqual([
        "Venus, 1 events",
        "Mars, 1 events",
      ]);
    });

    it("keeps an event that fills one week in the days of a week it only partly covers", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
      );

      await waitFor(() => {
        expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(2);
      }, BUILDER_WAIT);

      // The retrograde ends on Friday the 20th, so the third week's bar does not draw it.
      expect(readPills(await findDayCell("2026-03-16"))).toStrictEqual([
        "Mercury, 1 events",
      ]);
    });

    it("draws an event through every day of the month once, in the month's band", async () => {
      const transit: FixtureEvent = {
        attributeIds: ["body-mars"],
        end: "2026-06-01T00:00:00.000Z",
        id: "event-long-transit",
        name: "Long Transit",
        note: "Mars runs through the spring",
        start: "2026-01-01T00:00:00.000Z",
        timezone: "America/New_York",
      };

      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
        { api: { events: [...FIXTURE_EVENTS, transit] } },
      );

      const band = await screen.findByTestId(
        "calendar-all-month-bar",
        {},
        BUILDER_WAIT,
      );

      expect(readPills(band)).toStrictEqual(["Mars, 1 events"]);
      expect(readPills(await findDayCell("2026-03-25"))).toStrictEqual([
        "Venus, 1 events",
      ]);
    });

    it("draws an open group's whole-week event as a week band, and not in the days it runs through", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}${openGroups("/0:body-mercury")}`,
      );

      // Mercury's retrograde fills the weeks of the first and the eighth.
      await waitFor(() => {
        expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(2);
      }, BUILDER_WAIT);

      const [band] = screen.getAllByTestId("calendar-all-week-bar");

      await waitFor(() => {
        expect(band?.textContent).toContain("Mercury Retrograde");
      }, BUILDER_WAIT);

      const cell = await findDayCell("2026-03-04");

      expect(readPills(cell)).toStrictEqual([
        "Venus, 1 events",
        "Mars, 1 events",
      ]);
    });

    it("draws a band's closed groups as icons when the link's display asks", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}&display=${encodeURIComponent(JSON.stringify(["colors", "icons"]))}&grouping=${BODY_GROUPING}`,
      );

      const [band] = await screen.findAllByTestId(
        "calendar-all-week-bar",
        {},
        BUILDER_WAIT,
      );

      await waitFor(() => {
        expect(
          readPills(first(band === undefined ? [] : [band])),
        ).toStrictEqual(["Mercury, 1 events"]);
      }, BUILDER_WAIT);

      expect(band?.textContent).not.toContain("Mercury");
    });
  });

  describe("the week's all-week and all-day rows", () => {
    it("holds the groups of the events through the week by their own keys, not the timed ones the hour grid draws", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
      );

      const row = await screen.findByTestId("calendar-all-week");

      await waitFor(() => {
        expect(new Set(readPills(row))).toStrictEqual(
          new Set(["Mercury, 1 events"]),
        );
      }, BUILDER_WAIT);
    });

    it("opens and closes each row's groups from its button, in the link", async () => {
      const venus: FixtureEvent = {
        attributeIds: ["kind-aspect", "body-venus"],
        end: "2026-03-06T19:00:00.000Z",
        id: "event-venus",
        name: "Venus Aspect",
        note: "Venus is in aspect",
        start: "2026-03-02T06:00:00.000Z",
        timezone: "America/New_York",
      };

      await renderCalendarRoute(
        `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${NO_GROUPING}${openGroups("/0:kind-aspect")}`,
        { api: { events: [...FIXTURE_EVENTS, venus] } },
      );

      const grid = await screen.findByTestId("calendar-hour-grid");
      const pillOf = (name: string): HTMLElement | undefined =>
        within(grid)
          .queryAllByTestId("calendar-group-pill")
          .find((pill) => pill.ariaLabel?.startsWith(name));

      await waitFor(() => {
        expect(pillOf("Aspect")?.getAttribute("aria-expanded")).toBe("true");
        expect(pillOf("Planetary")?.getAttribute("aria-expanded")).toBe(
          "false",
        );
      }, BUILDER_WAIT);

      const press = (name: RegExp): void => {
        fireEvent.click(within(grid).getByRole("button", { name }));
      };

      // The week's row holds Mercury alone, which is planetary, and the days' Venus.
      press(/^W10\. Click to open/u);

      await waitFor(() => {
        expect(pillOf("Planetary")?.getAttribute("aria-expanded")).toBe("true");
      }, BUILDER_WAIT);

      press(/^Mar 1-7\. Click to close/u);

      await waitFor(() => {
        expect(pillOf("Aspect")?.getAttribute("aria-expanded")).toBe("false");
      }, BUILDER_WAIT);
      // Written to the link, so a shared link reproduces it; Venus stays open everywhere but this week's days.
      await waitFor(() => {
        expect(readOpenLink()).toStrictEqual(
          expect.arrayContaining([
            "/0:kind-aspect",
            "w2026-03-01/*",
            "!a2026-03-04/*",
          ]),
        );
      });
    });
  });

  describe("the hour grid's groups", () => {
    it("draws a whole day's crowd side by side, in no group", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${NO_GROUPING}`,
        {
          api: {
            events: createBusyEvents("2026-03-04T14:00:00.000Z", 9),
          },
        },
      );

      const column = await screen.findByRole(
        "group",
        { name: /^Wed 4,/u },
        BUILDER_WAIT,
      );

      expect(
        column.querySelectorAll('[data-slot="event-calendar-event"]'),
      ).toHaveLength(9);
      expect(within(column).queryByTestId("calendar-group-pill")).toBeNull();
    });

    it("nests a second facet's columns under the first's groups, from each event's own keys", async () => {
      const nested = encodeURIComponent(
        JSON.stringify({ facets: ["body", "simple-aspect"] }),
      );
      const squares = Array.from({ length: 5 }, (_, index): FixtureEvent => ({
        attributeIds: ["simple-aspect-square", "body-mars"],
        end: `2026-03-04T14:0${String(index)}:00.000Z`,
        id: `event-square-${String(index)}`,
        name: `Mars Square ${String(index)}`,
        note: "Mars squares Saturn",
        start: `2026-03-04T14:0${String(index)}:00.000Z`,
        timezone: "America/New_York",
      }));

      await renderCalendarRoute(
        `/?layout=calendar-week&${dateParameter("2026-03-04")}&grouping=${nested}`,
        { api: { events: squares } },
      );

      const column = await screen.findByRole(
        "group",
        { name: /, Mars, Square$/u },
        BUILDER_WAIT,
      );

      // Side by side rather than merged, for the column is as wide as they need.
      expect(
        column.querySelectorAll('[data-slot="event-calendar-event"]'),
      ).toHaveLength(5);
      expect(readHeadings("Body")).toStrictEqual(["Mars5"]);
      expect(readHeadings("Simple Aspect")).toStrictEqual(["Square5"]);
    });
  });

  describe("the Group menu's Expand all and Collapse all", () => {
    it.each(["calendar-month", "calendar-week", "calendar-day"])(
      "open and close every card on the page in the %s",
      async (layout) => {
        await renderCalendarRoute(
          `/?layout=${layout}&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
          {
            api: {
              events: [
                ...FIXTURE_EVENTS,
                ...createBusyEvents("2026-03-04T14:00:00.000Z", 13),
              ],
            },
          },
        );
        await screen.findAllByTestId(
          "calendar-group-pill",
          undefined,
          BUILDER_WAIT,
        );

        await pickBodyAction("Expand all");
        await waitFor(() => {
          expect(readOpenStates()).toStrictEqual(new Set(["true"]));
        }, BUILDER_WAIT);

        await pickBodyAction("Collapse all");
        await waitFor(() => {
          expect(readOpenStates()).toStrictEqual(new Set(["false"]));
        }, BUILDER_WAIT);
      },
    );

    it("are not offered in a day the groups divide whose week nothing runs through, which has nothing to open", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-day&${dateParameter("2026-03-04")}&grouping=${BODY_GROUPING}`,
        { api: { events: createBusyEvents("2026-03-04T14:00:00.000Z", 2) } },
      );
      fireEvent.click(await findFacetName("Body"));
      await screen.findByRole("menuitem", { name: /^Remove/u }, BUILDER_WAIT);

      expect(screen.queryByRole("menuitem", { name: "Expand all" })).toBeNull();
    });
  });
});
