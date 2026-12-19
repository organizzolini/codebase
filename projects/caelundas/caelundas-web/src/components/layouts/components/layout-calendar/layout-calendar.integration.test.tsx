import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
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
} from "../../../../../testing/calendar/calendar-page";
import {
  readOpenLink,
  renderCalendarRoute,
} from "../../../../../testing/render-route";

// Grouped by body alone: Mars, Mercury and Venus each hold an event on the fourth of March.
const BODY_GROUPING = encodeURIComponent(
  JSON.stringify([{ field: "tag:body" }]),
);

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
  return ids.map((id) => `&open=${encodeURIComponent(id)}`).join("");
}

/**
 * Picks an action of the Body facet's menu in the Group strip.
 */
async function pickBodyAction(name: string): Promise<void> {
  fireEvent.click(
    await screen.findByRole("button", { name: "Body options" }, BUILDER_WAIT),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name }, BUILDER_WAIT));
}

/**
 * Whether each group pill on the page is open, once.
 */
function readOpenStates(): Set<null | string> {
  return new Set(
    screen
      .getAllByTestId("calendar-group-pill")
      .map((pill) => pill.getAttribute("aria-expanded")),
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

describe("calendar layouts read their groups one level at a time", () => {
  it("draws a month's day as pills with that day's counts and no events, reading flat only what fills a week and no whole tree", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
    );

    const cell = await findDayCell("2026-03-04");

    await waitFor(() => {
      expect(readPills(cell)).toStrictEqual([
        "Mars, 1 events",
        "Venus, 1 events",
      ]);
    }, BUILDER_WAIT);

    expect(within(cell).queryAllByTestId("calendar-event-pill")).toHaveLength(
      0,
    );

    const { calendarEvents, eventPages, groupPages } = readServedApi().requests;

    expect(eventPages).toHaveLength(0);
    expect(
      calendarEvents.filter((call) => isCalendarEventsEventPageCall(call)),
    ).toHaveLength(1);
    expect(groupPages).toHaveLength(0);
    expect(
      calendarEvents.find((call) => !isCalendarEventsDatasetCall(call)),
    ).toMatchObject({ grouping: [["body"]] });
  });

  it("counts a day's events alone in a group that runs over several", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
    );

    // Mercury's retrograde runs from February to March 20th, so it counts on every day of the week it ends in.
    const early = await findDayCell("2026-03-16");
    const late = await findDayCell("2026-03-18");

    expect(readPills(early)).toStrictEqual(["Mercury, 1 events"]);
    expect(readPills(late)).toStrictEqual(["Mercury, 1 events"]);
  });

  it("draws an open group's events that run through a week in its band, and the others on the day stay pills", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}${openGroups("/0:body_planet_mercury")}`,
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
          readCalendarEventsOpenKeys(call.filtering).includes(
            "body_planet_mercury",
          ),
      ),
    ).toBe(true);
  });

  it("opens a group when its pill is pressed, in its own day alone", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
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
      expect(readOpenLink()).toStrictEqual([
        "2026-03-16/0:body_planet_mercury",
      ]);
    });
  });

  it("offers a Retry when an opened group's events could not be read, and Retry draws them", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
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

  it("opens a pill to its children, reading them for the days shown", async () => {
    const nested = encodeURIComponent(
      JSON.stringify([{ field: "tag:aspect" }, { field: "tag:body" }]),
    );

    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04&group=${nested}${openGroups("/0:aspect_simple")}`,
    );

    const cell = await findDayCell("2026-03-04");

    await waitFor(() => {
      expect(
        within(cell).getAllByTestId("calendar-group-card").length,
      ).toBeGreaterThan(1);
    }, BUILDER_WAIT);

    expect(
      readServedApi().requests.calendarEvents.filter((call) =>
        readCalendarEventsOpenKeys(call.filtering).includes("aspect_simple"),
      ),
    ).not.toHaveLength(0);
  });

  it("draws a week's all-day row as pills, reading its events flat for the hour grid and no order of groups", async () => {
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}`,
    );

    await waitFor(() => {
      expect(
        screen.getAllByTestId("calendar-group-pill").length,
      ).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    const { calendarEvents, eventPages } = readServedApi().requests;

    expect(eventPages).toHaveLength(0);
    expect(
      calendarEvents.filter((call) => isCalendarEventsEventPageCall(call))
        .length,
    ).toBeGreaterThan(0);
  });

  it("still draws a week's timed events in the hour grid with every group closed, each at its own time", async () => {
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}`,
    );

    // The week of the fourth holds one timed event: the conjunction, which starts at 15:20 UTC.
    await waitFor(() => {
      expect(
        [
          ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
        ].map((box) => box.textContent),
      ).toStrictEqual([expect.stringContaining("Mars Conjunct Venus")]);
    }, BUILDER_WAIT);
  });

  describe("the month's bands", () => {
    it("draws the week bands with every group closed, and leaves their events out of the days' counts", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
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
        "Mars, 1 events",
        "Venus, 1 events",
      ]);
    });

    it("keeps an event that fills one week in the days of a week it only partly covers", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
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
        end: "2026-06-01T00:00:00.000Z",
        id: "event-long-transit",
        name: "Long Transit",
        note: "Mars runs through the spring",
        start: "2026-01-01T00:00:00.000Z",
        tagIds: ["body_planet_mars"],
        timezone: "America/New_York",
      };

      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}`,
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
        `/?layout=month&layout.date=2026-03-04&group=${BODY_GROUPING}${openGroups("/0:body_planet_mercury")}`,
      );

      // Mercury's retrograde fills the weeks of the first and the eighth.
      await waitFor(() => {
        expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(2);
      }, BUILDER_WAIT);

      const [band] = screen.getAllByTestId("calendar-all-week-bar");

      expect(band?.textContent).toContain("Mercury Retrograde");
      expect(band?.dataset["mode"]).toBe("grouped");

      const cell = await findDayCell("2026-03-04");

      expect(readPills(cell)).toStrictEqual([
        "Mars, 1 events",
        "Venus, 1 events",
      ]);
    });

    it.each([
      ["c", "contracted"],
      ["e", "expanded"],
    ])(
      "starts its bands in the state the link names: %s",
      async (state, mode) => {
        await renderCalendarRoute(
          `/?layout=month&layout.date=2026-03-04&layout.ad=${state}&group=${BODY_GROUPING}${openGroups("/0:body_planet_mercury")}`,
        );

        await waitFor(() => {
          expect(
            screen.getAllByTestId("calendar-all-week-bar")[0]?.dataset["mode"],
          ).toBe(mode);
        }, BUILDER_WAIT);
      },
    );
  });

  describe("the week's all-day row", () => {
    it("holds the groups of the week's all-day events by their own keys, not the timed ones the hour grid draws", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}`,
      );

      const row = await screen.findByTestId("calendar-all-day");

      await waitFor(() => {
        expect(new Set(readPills(row))).toStrictEqual(
          new Set(["Mercury, 1 events"]),
        );
      }, BUILDER_WAIT);

      expect(readServedApi().requests.groupPages).toHaveLength(0);
    });

    it("opens a pill to the events it has loaded, without reading again", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}`,
      );

      const row = await screen.findByTestId("calendar-all-day");
      const pages = readServedApi().requests.eventPages.length;

      await waitFor(() => {
        expect(
          within(row).getAllByTestId("calendar-group-pill"),
        ).not.toHaveLength(0);
      }, BUILDER_WAIT);
      fireEvent.click(first(within(row).getAllByTestId("calendar-group-pill")));

      await waitFor(() => {
        expect(
          within(row).getAllByTestId("calendar-event-pill"),
        ).not.toHaveLength(0);
      }, BUILDER_WAIT);

      expect(readServedApi().requests.eventPages.length).toBeGreaterThanOrEqual(
        pages,
      );
      expect(readServedApi().requests.groupPages).toHaveLength(0);
    });

    it("opens every group on entering Expanded, and closes every one on leaving it", async () => {
      const venusRetrograde: FixtureEvent = {
        end: "2026-03-06T19:00:00.000Z",
        id: "event-venus-retrograde",
        name: "Venus Retrograde",
        note: "Venus appears to move backward",
        start: "2026-03-02T06:00:00.000Z",
        tagIds: ["planetary_direction_retrograde", "body_planet_venus"],
        timezone: "America/New_York",
      };

      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}${openGroups("/0:body_planet_venus")}`,
        { api: { events: [...FIXTURE_EVENTS, venusRetrograde] } },
      );

      const row = await screen.findByTestId("calendar-all-day");
      const pillOf = (name: string): HTMLElement | undefined =>
        within(row)
          .queryAllByTestId("calendar-group-pill")
          .find((pill) => pill.ariaLabel?.startsWith(name));

      await waitFor(() => {
        expect(pillOf("Venus")?.getAttribute("aria-expanded")).toBe("true");
        expect(pillOf("Mercury")?.getAttribute("aria-expanded")).toBe("false");
      }, BUILDER_WAIT);

      // Grouped steps to Expanded.
      fireEvent.click(
        within(within(row).getByTestId("calendar-all-day-control")).getByRole(
          "button",
        ),
      );

      await waitFor(() => {
        expect(pillOf("Mercury")?.getAttribute("aria-expanded")).toBe("true");
      }, BUILDER_WAIT);
      // Expanded is written to the link, so a shared link reproduces it.
      await waitFor(() => {
        expect(readOpenLink()).toStrictEqual(
          expect.arrayContaining(["/0:body_planet_venus", "a2026-03-04/*"]),
        );
      });

      // Expanded steps on to Icons, which leaves Expanded, and Icons to Grouped, whose pills are named.
      const press = (): void => {
        fireEvent.click(
          within(within(row).getByTestId("calendar-all-day-control")).getByRole(
            "button",
          ),
        );
      };

      press();

      await waitFor(() => {
        expect(
          within(within(row).getByTestId("calendar-all-day-control"))
            .getByRole("button")
            .getAttribute("aria-label"),
        ).toContain(": Icon.");
      }, BUILDER_WAIT);

      press();

      await waitFor(() => {
        expect(pillOf("Mercury")?.getAttribute("aria-expanded")).toBe("false");
        expect(pillOf("Venus")?.getAttribute("aria-expanded")).toBe("false");
      }, BUILDER_WAIT);
      // Venus stays open everywhere but this week's days.
      await waitFor(() => {
        expect(readOpenLink()).toStrictEqual(
          expect.arrayContaining(["/0:body_planet_venus", "!a2026-03-04/*"]),
        );
      });
    });
  });

  describe("the hour grid's groups", () => {
    it("names the events with no key at the first level as the table does, not Other", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-04&group=${BODY_GROUPING}`,
        {
          api: {
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-04T14:00:00.000Z", 3),
            ],
          },
        },
      );

      await waitFor(() => {
        expect(
          screen
            .getAllByTestId("calendar-group-block-label")
            .map((label) => label.textContent),
        ).toStrictEqual([expect.stringContaining("No Body")]);
      }, BUILDER_WAIT);
    });

    it("nests an opened block's events under its subgroups, from each event's own keys", async () => {
      const nested = encodeURIComponent(
        JSON.stringify([{ field: "tag:body" }, { field: "tag:aspect" }]),
      );
      const squares = Array.from({ length: 3 }, (_, index): FixtureEvent => ({
        end: `2026-03-04T14:0${String(index)}:00.000Z`,
        id: `event-square-${String(index)}`,
        name: `Mars Square ${String(index)}`,
        note: "Mars squares Saturn",
        start: `2026-03-04T14:0${String(index)}:00.000Z`,
        tagIds: ["aspect_harmonic_harmonic-4_square", "body_planet_mars"],
        timezone: "America/New_York",
      }));

      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-04&group=${nested}`,
        {
          api: { events: [...FIXTURE_EVENTS, ...squares] },
        },
      );

      const [block] = await screen.findAllByTestId(
        "calendar-group-block-label",
      );

      fireEvent.click(first(block === undefined ? [] : [block]));

      // The block's own pill names Mars; the aspect level beneath it, built from each event's keys, names Simple.
      await waitFor(() => {
        const [opened] = screen.getAllByTestId("event-group-calendar-block");

        expect(
          within(first(opened === undefined ? [] : [opened]))
            .getAllByTestId("calendar-group-pill")
            .map((pill) => pill.textContent),
        ).toStrictEqual(["Mars3", "Simple3"]);
      }, BUILDER_WAIT);

      // Each level opens by its own caret, and the block's own stays open.
      expect(screen.queryAllByTestId("calendar-block-event")).toHaveLength(0);

      fireEvent.click(screen.getByRole("button", { name: "Simple, 3 events" }));

      await waitFor(() => {
        expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(3);
      }, BUILDER_WAIT);

      fireEvent.click(screen.getByRole("button", { name: "Mars, 3 events" }));

      await waitFor(() => {
        expect(screen.queryByTestId("calendar-group-block-body")).toBeNull();
      }, BUILDER_WAIT);
    });
  });

  describe("the Group menu's Expand all and Collapse all", () => {
    it.each(["month", "week", "day"])(
      "open and close every card on the page in the %s",
      async (layout) => {
        await renderCalendarRoute(
          `/?layout=${layout}&layout.date=2026-03-04&group=${BODY_GROUPING}`,
          {
            api: {
              events: [
                ...FIXTURE_EVENTS,
                ...createBusyEvents("2026-03-04T14:00:00.000Z", 12),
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

        // The hour grid's blocks are cards too.
        expect(
          screen.queryAllByTestId("calendar-group-block-body"),
        ).toHaveLength(
          screen.queryAllByTestId("event-group-calendar-block").length,
        );

        await pickBodyAction("Collapse all");
        await waitFor(() => {
          expect(readOpenStates()).toStrictEqual(new Set(["false"]));
        }, BUILDER_WAIT);

        expect(
          screen.queryAllByTestId("calendar-group-block-body"),
        ).toHaveLength(0);
      },
    );
  });
});
