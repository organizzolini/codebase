import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  readCalendarEventsDays,
  readRequestedDays,
  readServedApi,
} from "../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  findDayCell,
  findToolbar,
  pickCalendarLayout,
  readCalendarLayout,
} from "../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../testing/render-route";
import { setViewportWidth } from "../../../testing/viewport";
import { getRouter } from "../../router";

import { loadCalendar } from "./calendar-loader.utilities";

// The loader is spied on, to count the loads a width change asks for.
vi.mock(import("./calendar-loader.utilities"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
});

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

/**
 * The fixture's events with a run of busy ones from an instant.
 */
function withBusyEvents(
  start: string,
  count: number,
): { events: typeof FIXTURE_EVENTS } {
  return { events: [...FIXTURE_EVENTS, ...createBusyEvents(start, count)] };
}

const DAY = encodeURIComponent(JSON.stringify([{ field: "during-day" }]));

/**
 * The grouping the link holds, as the last rendered router holds it.
 */
function readGroup(): unknown {
  return vi.mocked(getRouter).mock.results.at(-1)?.value?.state.location.search
    .group;
}

/**
 * The names of the Group strip's buttons, once it is drawn.
 */
async function readGroupNames(): Promise<string[]> {
  const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

  return within(strip)
    .getAllByRole("button")
    .map((button) => button.ariaLabel ?? "");
}

/**
 * The grouping the last load returned.
 */
async function readLoadedGrouping(): Promise<unknown> {
  const result = vi.mocked(loadCalendar).mock.results.at(-1)?.value;
  const loaded = await result;

  return loaded.grouping;
}

/**
 * Resizes the window, as a rotation would.
 */
async function resizeTo(width: number): Promise<void> {
  await act(async () => {
    setViewportWidth(width);
    await Promise.resolve();
  });
}

// Each test renders the whole route; a loaded continuous integration runner
// took 5 to 7 seconds for the slowest of them, past the default 5, so the limit
// follows the other integration suites'.
vi.setConfig({ testTimeout: 30_000 });

const ALL_EVENTS = `&filter=${encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
)}`;

// The views are tested through the `/` route, the way the page uses them;
// they live apart from the route's own tests only to keep each file short.
describe("calendar views", () => {
  it("switches to the week view from the toolbar", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-04${ALL_EVENTS}`);

    await pickCalendarLayout("Week");

    await expect(
      screen.findByRole("button", { name: /^Mars Conjunct Venus, 10:20\sAM/u }),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
    await expect(readCalendarLayout()).resolves.toBe("Week");
  });

  it.each([
    {
      hidden: "Venus",
      link: `/?layout=day&layout.date=2026-03-20${ALL_EVENTS}`,
      shown: "Sun",
    },
  ])("shows only the days $link names", async ({ hidden, link, shown }) => {
    await renderCalendarRoute(link);

    await expect(
      screen.findByRole("button", {
        name: new RegExp(`^${shown} Ingress`, "u"),
      }),
    ).resolves.toBeDefined();
    expect(
      screen.queryByRole("button", {
        name: new RegExp(`^${hidden} Ingress`, "u"),
      }),
    ).toBeNull();
  });

  it("lists every event of a busy day's open group, with no overflow button", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`, {
      api: withBusyEvents("2026-03-12T14:00:00.000Z", 400),
    });

    // Each group of the day opens in place, reading its children and then its events a level at a time; the busy one lists all its rows.
    const cell = await findDayCell("2026-03-12");

    await waitFor(() => {
      for (const pill of within(cell).getAllByTestId("calendar-group-pill")) {
        if (pill.getAttribute("aria-expanded") === "false") {
          fireEvent.click(pill);
        }
      }

      // An open group lists every event, with no "+N more".
      expect(within(cell).queryByRole("button", { name: /more$/u })).toBeNull();
      expect(
        within(cell).getAllByTestId("calendar-event-pill").length,
      ).toBeGreaterThan(300);
    }, BUILDER_WAIT);
  });

  it("opens on the table on a phone and on the month wider", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout.date=2026-03-04");

    await expect(
      screen.findByTestId("layout-database-table"),
    ).resolves.toBeDefined();

    act(() => {
      setViewportWidth(1280);
    });

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
    expect(screen.queryByTestId("layout-database-table")).toBeNull();
  });

  it("keeps the view the link names whatever the width", async () => {
    setViewportWidth(375);
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04${ALL_EVENTS}`,
    );

    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });
    act(() => {
      setViewportWidth(1280);
    });

    expect(screen.queryByTestId("layout-database-table")).toBeNull();
    expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
  });

  it("picks a view from the toolbar's menu on a phone", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout.date=2026-03-04");

    await pickCalendarLayout("Month");

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it.each([
    {
      first: "2026-02-21",
      last: "2026-04-15",
      link: "month&layout.date=2026-03-04",
    },
    {
      first: "2026-02-28",
      last: "2026-03-08",
      link: "week&layout.date=2026-03-04",
    },
    {
      first: "2026-03-03",
      last: "2026-03-05",
      link: "day&layout.date=2026-03-04",
    },
    {
      first: "2026-03-01",
      last: "2026-03-31",
      link: "table&layout.date=2026-03-04",
    },
    {
      first: "2026-03-04",
      last: "2026-06-01",
      link: "table&layout.date=2026-03-04&layout.end=2026-06-01",
    },
  ])("reads only the days the $link view shows", async (expected) => {
    await renderCalendarRoute(`/?layout=${expected.link}${ALL_EVENTS}`);
    const api = readServedApi();

    const layoutCalls = (): typeof api.requests.calendarEvents =>
      api.requests.calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

    // A grouped layout reads its days as calendarEvents calls, once it has drawn; a week and a day read their events flat instead, for the hour grid and the all-day row.
    await waitFor(() => {
      expect(
        api.requests.events.length +
          api.requests.eventPages.length +
          layoutCalls().length,
      ).toBeGreaterThan(0);
    });

    const days = [
      ...[...api.requests.events, ...api.requests.eventPages].map(
        ({ filter }) => readRequestedDays(filter)?.join(" to "),
      ),
      ...layoutCalls().map(({ filtering }) =>
        readCalendarEventsDays(filtering)?.join(" to "),
      ),
    ];

    expect(new Set(days)).toStrictEqual(
      new Set([`${expected.first} to ${expected.last}`]),
    );
  });

  it("never reads more than a year of the table at once", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-04&layout.end=2033-03-04",
    );
    const api = readServedApi();
    const layoutCalls = (): typeof api.requests.calendarEvents =>
      api.requests.calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

    await waitFor(() => {
      expect(layoutCalls()).toHaveLength(1);
    });

    expect(readCalendarEventsDays(layoutCalls()[0]?.filtering)?.[1]).toBe(
      "2027-03-04",
    );
  });

  it("keeps the calendar on screen while a slow move reloads", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`, {
      api: { delay: 600 },
    });
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: /Next/u }),
    );

    // Past the moment a first load would show its skeleton, but before the
    // slow read answers.
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });

    expect(screen.queryByRole("status", { name: "Loading events" })).toBeNull();
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeDefined();
    await expect(findDayCell("2026-04-10")).resolves.toBeDefined();
  });

  it("falls back to the month for a view it does not know", async () => {
    await renderCalendarRoute("/?layout=year&layout.date=2026-03-01");

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it("says which days hold no events in the view shown", async () => {
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-05-06${ALL_EVENTS}`,
    );

    await expect(
      screen.findByText("No events this week"),
    ).resolves.toBeDefined();
  });

  it("reads a week already seen only once", async () => {
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04${ALL_EVENTS}`,
    );
    const api = readServedApi();
    const layoutCalls = (): typeof api.requests.calendarEvents =>
      api.requests.calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

    const toolbar = await findToolbar();

    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });
    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
    await waitFor(() => {
      expect(layoutCalls()).toHaveLength(2);
    });
    fireEvent.click(within(toolbar).getByRole("button", { name: /Previous/u }));
    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });

    expect(layoutCalls()).toHaveLength(2);
  });

  it("scrolls a phone's week sideways under a sticky hour column", async () => {
    setViewportWidth(375);
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04${ALL_EVENTS}`,
    );

    const event = await screen.findByRole("button", {
      name: /^Mars Conjunct Venus/u,
    });
    const grid = event.closest('[data-slot="event-calendar-time-grid"]');

    expect(grid?.className).toContain("min-w-[48rem]");
    expect(
      grid?.querySelector('[data-slot="event-calendar-time-gutter"]')
        ?.className,
    ).toContain("sticky");
  });

  it("hides the last window's empty notice while the next one loads", async () => {
    await renderCalendarRoute(`/?layout.date=2026-05-01${ALL_EVENTS}`, {
      api: { delay: 600 },
    });
    await screen.findByText("No events this month");
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: /Previous/u }),
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });

    expect(screen.queryByText("No events this month")).toBeNull();
    await expect(findDayCell("2026-04-10")).resolves.toBeDefined();
  });

  // A date group picked in the table stays in the link for every layout; the ones that divide by date leave it unused.
  it("keeps a date group through a visit to the month, which sets it aside", async () => {
    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-04&group=${DAY}`,
    );

    await waitFor(async () => {
      await expect(readGroupNames()).resolves.toContain("During / Day options");
    }, BUILDER_WAIT);

    await pickCalendarLayout("Month");

    await waitFor(async () => {
      await expect(readGroupNames()).resolves.not.toContain(
        "During / Day options",
      );
    }, BUILDER_WAIT);

    expect(readGroup()).toStrictEqual([{ field: "during-day" }]);

    await pickCalendarLayout("Table");

    await waitFor(async () => {
      await expect(readGroupNames()).resolves.toContain("During / Day options");
    }, BUILDER_WAIT);

    expect(readGroup()).toStrictEqual([{ field: "during-day" }]);
  });

  it.each([
    { hasDate: false, layout: "month" },
    { hasDate: false, layout: "day" },
    { hasDate: true, layout: "table" },
    { hasDate: true, layout: "charts" },
  ])(
    "gives the $layout Group menu a Date folder: $hasDate",
    async ({ hasDate, layout }) => {
      await renderCalendarRoute(`/?layout=${layout}&layout.date=2026-03-04`);

      const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

      fireEvent.click(
        await within(strip).findByRole("button", { name: /^Group/u }),
      );

      await screen.findByText("Every tag root, in order.", {}, BUILDER_WAIT);

      expect(
        screen
          .getAllByRole("treeitem")
          .some((row) => row.textContent.startsWith("Date")),
      ).toBe(hasDate);
    },
  );

  describe("a width change with no layout in the link", () => {
    const NO_LAYOUT = `/?layout.date=2026-03-04&group=${DAY}`;

    it("reloads when a rotation turns the table into the month, which sets the date group aside", async () => {
      setViewportWidth(375);
      vi.mocked(loadCalendar).mockClear();
      await renderCalendarRoute(NO_LAYOUT);

      await waitFor(async () => {
        await expect(readGroupNames()).resolves.toContain(
          "During / Day options",
        );
      }, BUILDER_WAIT);

      expect(loadCalendar).toHaveBeenCalledTimes(1);
      await expect(readLoadedGrouping()).resolves.toStrictEqual([
        { field: "during-day" },
      ]);

      await resizeTo(1280);

      await waitFor(() => {
        expect(loadCalendar).toHaveBeenCalledTimes(2);
      }, BUILDER_WAIT);

      await expect(readLoadedGrouping()).resolves.not.toContainEqual({
        field: "during-day",
      });

      await waitFor(async () => {
        await expect(readGroupNames()).resolves.not.toContain(
          "During / Day options",
        );
      }, BUILDER_WAIT);

      expect(readGroup()).toStrictEqual([{ field: "during-day" }]);
    });

    it("reloads when a rotation turns the month into the table, which groups by the date", async () => {
      vi.mocked(loadCalendar).mockClear();
      await renderCalendarRoute(NO_LAYOUT);

      await waitFor(async () => {
        await expect(readGroupNames()).resolves.not.toContain(
          "During / Day options",
        );
      }, BUILDER_WAIT);

      expect(loadCalendar).toHaveBeenCalledTimes(1);

      await resizeTo(375);

      await waitFor(() => {
        expect(loadCalendar).toHaveBeenCalledTimes(2);
      }, BUILDER_WAIT);

      await expect(readLoadedGrouping()).resolves.toStrictEqual([
        { field: "during-day" },
      ]);

      await waitFor(async () => {
        await expect(readGroupNames()).resolves.toContain(
          "During / Day options",
        );
      }, BUILDER_WAIT);
    });

    it("does not reload when the link names the layout", async () => {
      vi.mocked(loadCalendar).mockClear();
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-04&group=${DAY}`,
      );
      await waitFor(async () => {
        await expect(readGroupNames()).resolves.toContain(
          "During / Day options",
        );
      }, BUILDER_WAIT);

      await resizeTo(375);
      await new Promise((done) => {
        setTimeout(done, 500);
      });

      expect(loadCalendar).toHaveBeenCalledTimes(1);
    });
  });
});
