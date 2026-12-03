import { act, fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../testing/calendar/calendar-api";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../../testing/calendar/calendar-fixture";
import {
  findDayCell,
  findToolbar,
  pickCalendarLayout,
  readCalendarLayout,
} from "../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../testing/render-route";
import { setViewportWidth } from "../../../../testing/viewport";

/**
 * The fixture's events with a run of busy ones from an instant.
 */
function withBusyEvents(
  start: string,
  count: number,
): { events: typeof FIXTURE_EVENTS } {
  return { events: [...FIXTURE_EVENTS, ...createBusyEvents(start, count)] };
}

// Each test renders the whole route; a loaded continuous integration runner
// took 5 to 7 seconds for the slowest of them, past the default 5, so the limit
// follows the other integration suites'.
vi.setConfig({ testTimeout: 30_000 });

// The views are tested through the `/` route, the way the page uses them;
// they live apart from the route's own tests only to keep each file short.
describe("calendar views", () => {
  it("switches to the week view from the toolbar", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04");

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
      link: "/?layout=day&layout.date=2026-03-20",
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
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: withBusyEvents("2026-03-12T14:00:00.000Z", 400),
    });

    // Each group of the day opens in place, then the groups nested in it; the busy one lists all its rows.
    const cell = await findDayCell("2026-03-12");

    for (let pass = 0; pass < 8; pass += 1) {
      for (const chip of within(cell).getAllByTestId("calendar-group-chip")) {
        if (chip.getAttribute("aria-expanded") === "false") {
          fireEvent.click(chip);
        }
      }
    }

    // An open group lists every event, with no "+N more".
    expect(within(cell).queryByRole("button", { name: /more$/u })).toBeNull();
    expect(
      within(cell).getAllByTestId("calendar-event-chip").length,
    ).toBeGreaterThan(300);
  });

  it("opens on the table on a phone and on the month wider", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout.date=2026-03-04");

    await expect(screen.findByTestId("table")).resolves.toBeDefined();

    act(() => {
      setViewportWidth(1280);
    });

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
    expect(screen.queryByTestId("table")).toBeNull();
  });

  it("keeps the view the link names whatever the width", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout=week&layout.date=2026-03-04");

    await screen.findByRole("button", { name: /^Mars Conjunct Venus/u });
    act(() => {
      setViewportWidth(1280);
    });

    expect(screen.queryByTestId("table")).toBeNull();
    expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
  });

  it("opens a link to the retired agenda view as the table", async () => {
    await renderCalendarRoute("/?layout=agenda&layout.date=2026-03-04");

    await expect(screen.findByTestId("table")).resolves.toBeDefined();
    await expect(readCalendarLayout()).resolves.toBe("Table");
  });

  it("opens a link to the retired three-day view as the week", async () => {
    await renderCalendarRoute("/?layout=three-day&layout.date=2026-03-04");

    await expect(
      screen.findByRole("button", { name: /^Mars Conjunct Venus, 10:20\sAM/u }),
    ).resolves.toBeDefined();
    await expect(readCalendarLayout()).resolves.toBe("Week");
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
      end: "2026-04-16T00:00:00.000Z",
      link: "month&layout.date=2026-03-04",
      start: "2026-02-21T00:00:00.000Z",
    },
    {
      end: "2026-03-09T00:00:00.000Z",
      link: "week&layout.date=2026-03-04",
      start: "2026-02-28T00:00:00.000Z",
    },
    {
      end: "2026-03-06T00:00:00.000Z",
      link: "day&layout.date=2026-03-04",
      start: "2026-03-03T00:00:00.000Z",
    },
    {
      // The table's days are the data's own, New York's midnights.
      end: "2026-04-03T04:00:00.000Z",
      link: "table&layout.date=2026-03-04",
      start: "2026-03-04T05:00:00.000Z",
    },
    {
      end: "2026-06-02T04:00:00.000Z",
      link: "table&layout.date=2026-03-04&layout.days=90",
      start: "2026-03-04T05:00:00.000Z",
    },
  ])("reads only the days the $link view shows", async (expected) => {
    await renderCalendarRoute(`/?layout=${expected.link}`);
    const api = readServedApi();

    const reads = [...api.requests.events, ...api.requests.eventPages];

    expect(reads.map(({ period }) => period)).toStrictEqual([
      { end: expected.end, start: expected.start },
    ]);
  });

  it("never reads more than a year of the table at once", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-04&layout.days=2557",
    );
    const api = readServedApi();

    expect(api.requests.eventPages[0]?.period.end).toBe(
      "2026-04-03T04:00:00.000Z",
    );
  });

  it("keeps the calendar on screen while a slow move reloads", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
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
    await renderCalendarRoute("/?layout=week&layout.date=2026-05-06");

    await expect(
      screen.findByText("No events this week"),
    ).resolves.toBeDefined();
  });

  it("reads a window already seen only once", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04");
    const api = readServedApi();

    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
    await findDayCell("2026-04-10");
    fireEvent.click(within(toolbar).getByRole("button", { name: /Previous/u }));
    await screen.findByRole("grid", { name: "March 2026" });

    expect(api.requests.eventPages).toHaveLength(2);
  });

  it("scrolls a phone's week sideways under a sticky hour column", async () => {
    setViewportWidth(375);
    await renderCalendarRoute("/?layout=week&layout.date=2026-03-04");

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
    await renderCalendarRoute("/?layout.date=2026-05-01", {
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
});
