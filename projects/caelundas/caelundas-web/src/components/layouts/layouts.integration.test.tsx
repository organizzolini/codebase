import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  installPageClock,
  runPageClock,
} from "../../../testing/browser/page-clock";
import { setViewportWidth } from "../../../testing/browser/viewport";
import {
  isCalendarEventsDatasetCall,
  readCalendarEventsDays,
  readServedApi,
} from "../../../testing/calendar/calendar-api/calendar-api";
import { ROOT_SLUG } from "../../../testing/calendar/calendar-builders";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../testing/calendar/calendar-fixture";
import {
  attributeRowElement,
  BUILDER_WAIT,
  findDayCell,
  findLayoutRow,
  findToolbar,
  openAttributeRow,
  openStripMenu,
  pickCalendarLayout,
  readCalendarLayout,
} from "../../../testing/calendar/calendar-page";
import { dateParameter, monthParameter } from "../../../testing/event-filters";
import { renderCalendarRoute } from "../../../testing/render-route";
import { getRouter } from "../../router";
import { loadCalendar } from "../calendar-page/components/index-calendar/calendar-loader.utilities";

// The loader is spied on, to count the loads a width change asks for.
vi.mock(
  import("../calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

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

// Tested through the `/` route, as the page uses it; the first took 28 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 60_000 });

const DAY = encodeURIComponent(JSON.stringify({ facets: ["end-day"] }));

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
  const strip = await screen.findByRole(
    "group",
    { name: "Group" },
    BUILDER_WAIT,
  );

  return within(strip)
    .getAllByRole("button")
    .map((button) => button.textContent);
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

// The views are tested through the `/` route, the way the page uses them;
// they live apart from the route's own tests only to keep each file short.
describe("calendar views", () => {
  it("switches to the week view from the toolbar", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-04")}`);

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
      link: `/?layout=calendar-day&${dateParameter("2026-03-20")}`,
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
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, {
      api: withBusyEvents("2026-03-12T14:00:00.000Z", 150),
    });

    // Each group of the day opens in place, reading its children and then its events a facet at a time; the busy one lists all its rows, more than the 100 of a default page.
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
      ).toBeGreaterThanOrEqual(150);
    }, BUILDER_WAIT);
  });

  // A percentage of a phone's height, a minimum alone, is nothing to touch.
  it("takes touches over the whole screen of a phone's skyfield", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout=skyfield");
    const surface = await screen.findByTestId("skyfield-explorer-surface");

    expect(surface.className).toContain("fixed inset-0");
    expect(surface.className).not.toContain("size-full");

    await resizeTo(1280);

    expect(surface.className).toContain("relative size-full");
  });

  it("opens on the table on a phone and on the month wider", async () => {
    setViewportWidth(375);
    await renderCalendarRoute(`/?${dateParameter("2026-03-04")}`);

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
      `/?layout=calendar-week&${dateParameter("2026-03-04")}`,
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
    await renderCalendarRoute(`/?${dateParameter("2026-03-04")}`);

    fireEvent.click(
      await screen.findByRole("button", { name: "Layout" }, BUILDER_WAIT),
    );
    fireEvent.click(await findLayoutRow("calendar-month"));
    fireEvent.click(
      await screen.findByRole("button", { name: /^(Close|Show)/u }),
    );

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it.each([
    {
      days: ["2026-02-21 to 2026-04-15"],
      link: `calendar-month&${dateParameter("2026-03-04")}`,
    },
    {
      // The whole week and the one on either side, which scrolling sideways reaches.
      days: [
        "2026-02-22 to 2026-02-28",
        "2026-03-01 to 2026-03-07",
        "2026-03-08 to 2026-03-14",
      ],
      link: `calendar-week&${dateParameter("2026-03-04")}`,
    },
    {
      days: [
        "2026-02-22 to 2026-02-28",
        "2026-03-01 to 2026-03-07",
        "2026-03-08 to 2026-03-14",
      ],
      link: `calendar-day&${dateParameter("2026-03-04")}`,
    },
    {
      days: ["2026-03-01 to 2026-03-31"],
      link: `table&${monthParameter("2026-03-04")}`,
    },
    {
      days: ["2026-03-04 to 2026-06-01"],
      link: `table&${dateParameter("2026-03-04", "2026-06-01")}`,
    },
  ])("reads only the days the $link view shows", async (expected) => {
    await renderCalendarRoute(`/?layout=${expected.link}`);
    const api = readServedApi();

    const layoutCalls = (): typeof api.requests.calendarEvents =>
      api.requests.calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

    // Every layout reads its days as calendarEvents calls, once it has drawn.
    await waitFor(() => {
      expect(
        new Set(
          layoutCalls().map(({ filtering }) =>
            readCalendarEventsDays(filtering)?.join(" to "),
          ),
        ),
      ).toStrictEqual(new Set(expected.days));
    });
  });

  it("shows the error screen for a table of more than a year", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-04", "2033-03-04")}`,
    );

    await expect(screen.findByRole("alert")).resolves.toBeDefined();
  });

  it("keeps the calendar on screen while a slow move reloads", async () => {
    installPageClock();
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
    const toolbar = await findToolbar();
    const held = readServedApi().hold("groupPages");
    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
    await held.requested;

    // Past the moment a first load would show its skeleton.
    await runPageClock(400);

    expect(screen.queryByRole("status", { name: "Loading events" })).toBeNull();
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeDefined();

    held.release();

    await expect(findDayCell("2026-04-10")).resolves.toBeDefined();
  });

  it("shows the error screen for a layout it does not know", async () => {
    await renderCalendarRoute(`/?layout=year&${dateParameter("2026-03-01")}`);

    await expect(
      screen.findByText("This link could not be read"),
    ).resolves.toBeDefined();
  });

  it("says which days hold no events in the view shown", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-05-06")}`,
    );

    await expect(
      screen.findByText("No events this week"),
    ).resolves.toBeDefined();
  });

  it("reads a week already seen only once, and the one past it ahead", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}`,
    );
    const api = readServedApi();
    const readWeeks = (): (string | undefined)[] =>
      api.requests.calendarEvents
        .filter((call) => !isCalendarEventsDatasetCall(call))
        .map(({ filtering }) => readCalendarEventsDays(filtering)?.[0])
        .toSorted();
    const weeks = ["2026-02-22", "2026-03-01", "2026-03-08"];
    const toolbar = await findToolbar();

    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });
    await waitFor(() => {
      expect(readWeeks()).toStrictEqual(weeks);
    });

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
    await waitFor(() => {
      expect(readWeeks()).toStrictEqual([...weeks, "2026-03-15"]);
    });
    fireEvent.click(within(toolbar).getByRole("button", { name: /Previous/u }));
    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });
    await api.settle();

    expect(readWeeks()).toStrictEqual([...weeks, "2026-03-15"]);
  });

  it("scrolls a phone's week sideways beside its hours, wider than the page", async () => {
    setViewportWidth(375);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}`,
    );
    await screen.findByTestId("calendar-hour-grid");

    const hours = document.querySelector<HTMLElement>("[data-grid-hours]");

    // Three weeks of at least 672 pixels, opened at the link's own day.
    await waitFor(() => {
      expect(
        Number.parseFloat(
          hours?.querySelector<HTMLElement>(":scope > div")?.style.width ?? "",
        ),
      ).toBeGreaterThanOrEqual(3 * 672);
    });
    expect(hours?.scrollLeft).toBeGreaterThan(672);
    expect(
      hours?.querySelector('[data-slot="event-calendar-time-gutter"]'),
    ).toBeNull();

    vi.restoreAllMocks();
  });

  it("hides the last window's empty notice while the next one loads", async () => {
    installPageClock();
    await renderCalendarRoute(`/?${dateParameter("2026-05-01")}`);
    await screen.findByText("No events this month");
    const toolbar = await findToolbar();
    const held = readServedApi().hold("groupPages");
    fireEvent.click(within(toolbar).getByRole("button", { name: /Previous/u }));
    await held.requested;
    await runPageClock(400);

    expect(screen.queryByText("No events this month")).toBeNull();

    held.release();

    await expect(findDayCell("2026-04-10")).resolves.toBeDefined();
  });

  // A date group picked in the table stays in the link for every layout; the ones that divide by date leave it unused.
  it("drops a date group on a visit to the month, which cannot draw it", async () => {
    await renderCalendarRoute(
      `/?layout=table&${monthParameter("2026-03-04")}&grouping=${DAY}`,
    );

    await waitFor(async () => {
      await expect(readGroupNames()).resolves.toContain("End");
    }, BUILDER_WAIT);

    await pickCalendarLayout("Month");

    await waitFor(async () => {
      await expect(readGroupNames()).resolves.not.toContain("End");
    }, BUILDER_WAIT);

    expect(readGroup()).toBeUndefined();
  });

  it.each([
    { hasStart: false, layout: "calendar-month" },
    { hasStart: false, layout: "calendar-day" },
    { hasStart: true, layout: "table" },
    { hasStart: true, layout: "charts" },
  ])(
    "lists Start in the $layout Group menu: $hasStart",
    async ({ hasStart, layout }) => {
      await renderCalendarRoute(
        `/?layout=${layout}&${dateParameter("2026-03-04")}`,
      );

      await openStripMenu("Group");
      await openAttributeRow(ROOT_SLUG);
      await waitFor(() => attributeRowElement("sign"), BUILDER_WAIT);

      expect(
        screen.queryAllByRole("treeitem", { name: /^Start/u }).length > 0,
      ).toBe(hasStart);
    },
  );

  it.each([
    { from: 375, to: 1280 },
    { from: 1280, to: 375 },
  ])(
    "reloads when a link with no layout turns from $from to $to pixels wide",
    async ({ from, to }) => {
      setViewportWidth(from);
      vi.mocked(loadCalendar).mockClear();
      await renderCalendarRoute(`/?${dateParameter("2026-03-04")}`);

      await waitFor(() => {
        expect(loadCalendar).toHaveBeenCalledTimes(1);
      }, BUILDER_WAIT);

      await resizeTo(to);

      await waitFor(() => {
        expect(loadCalendar).toHaveBeenCalledTimes(2);
      }, BUILDER_WAIT);
    },
  );
});
