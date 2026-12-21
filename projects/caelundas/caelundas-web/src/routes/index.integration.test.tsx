import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import {
  readServedApi,
  serveCalendarApi,
} from "../../testing/calendar/calendar-api/calendar-api";
import { ALL_EVENTS } from "../../testing/calendar/calendar-api/index-route/calendar-route-helpers";
import {
  BUILDER_WAIT,
  findMonthEvent,
  findMonthEvents,
  findToolbar,
  queryMonthEvent,
} from "../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../testing/render-route";
import { resetFollowing } from "../components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { getRouter } from "../router";

import { Route } from "./index";

// The loader's reads are counted through the spy, which still reads.
vi.mock(
  import("../components/calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Each click of the View menu re-renders the whole route, which a slow
// continuous integration runner needs well past the default time for: a
// loaded runner passed 15 seconds on the menus' test, so the limit is three
// times that.
vi.setConfig({ testTimeout: 45_000 });

describe("index", () => {
  beforeEach(() => {
    resetFollowing();
  });

  it("renders its page", async () => {
    serveCalendarApi();

    await renderRoute(getRouter(), "/");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
  });

  it("shows the requested month as a grid under one toolbar row", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    const grid = await screen.findByRole("grid", { name: "March 2026" });
    const toolbar = screen.getByTestId("calendar-toolbar");

    expect(grid).toBeDefined();
    expect(
      within(toolbar).getByRole("button", { name: /Next/u }),
    ).toBeDefined();
    expect(
      within(toolbar).getByRole("group", { name: "Layout" }).textContent,
    ).toBe("LayoutMonth");
    expect(
      within(toolbar).getByRole("group", { name: "Display" }).textContent,
    ).toBe("DisplayGlyphs");
  });

  it("fills the window under the toolbar on a wide screen, the month included, so no blank band shows below", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    await screen.findByTestId("layout-calendar-month");

    const section = document.querySelector("section");

    expect(section?.className).toContain("h-dvh");
    expect(section?.className).not.toContain("min-h-dvh");
  });

  it("draws the month's week bars in the same paint as the grid, from the load, with no event page read after it", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);
    const api = readServedApi();

    // Checked without waiting, as a read of the bars' own would still be
    // pending now. Mercury Retrograde runs through March 1's and March 8's weeks whole.
    expect(
      screen.getAllByTestId("calendar-all-week-bar").length,
    ).toBeGreaterThan(0);

    const loads = api.requests.calendarEvents.length;

    await waitFor(() => {
      expect(document.querySelector("section")?.getAttribute("aria-busy")).toBe(
        "false",
      );
    }, BUILDER_WAIT);

    expect(api.requests.calendarEvents).toHaveLength(loads);
  });

  it("shows each event at its time in the observer's zone", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const event = await findMonthEvent(/^Mars Conjunct Venus/u);

    expect(
      within(event).getByText(
        "Aspect / Simple / Major / Conjunct; Body / Mars; Body / Venus. Instant",
      ),
    ).toBeDefined();
    expect(event.closest("li")?.textContent).toContain("10:20");
  });

  it("tells a span apart from an instant by its derived duration", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const [span] = await findMonthEvents(/^Mercury Retrograde/u);

    expect(span).toBeDefined();
    expect(
      within(span ?? document.body).getByText(
        "Body / Mercury; Planetary / Direction / Retrograde Period. 22 days, 12 hours, 44 minutes",
      ),
    ).toBeDefined();
  });

  it("moves to the next month and reads its events", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

    await expect(
      screen.findByRole("grid", { name: "April 2026" }),
    ).resolves.toBeDefined();
    await expect(findMonthEvent(/^Mars Square Saturn/u)).resolves.toBeDefined();
  });

  it("offers the covered dates for a month outside the data", async () => {
    await renderCalendarRoute(`/?layout.date=2025-01-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "January 2025" });

    // The month reads its groups, whose empty top level then explains the days.
    await expect(screen.findByText("Outside the data")).resolves.toBeDefined();
    expect(
      screen.getByText("Events run from Feb 26, 2026 to Jun 21, 2026."),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Go to Feb 26, 2026" }));

    await expect(
      screen.findByRole("grid", { name: "February 2026" }),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Outside the data")).toBeNull();
  });

  it("offers the last covered day for a month after the data", async () => {
    await renderCalendarRoute(`/?layout.date=2030-01-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "January 2030" });

    fireEvent.click(
      await screen.findByRole("button", { name: "Go to Jun 21, 2026" }),
    );

    await waitFor(() => {
      expect(queryMonthEvent(/^Sun Ingress Cancer/u)).not.toBeNull();
    }, BUILDER_WAIT);
  });

  it("says when a month inside the data holds no events", async () => {
    await renderCalendarRoute(`/?layout.date=2026-05-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "May 2026" });

    // The month reads its groups, whose empty top level then explains the days.
    await expect(
      screen.findByText("No events this month"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Outside the data")).toBeNull();
  });

  it("shows a skeleton while the API answers", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { hang: true },
      waitForLoad: false,
    });

    await expect(
      screen.findByRole("status", { name: "Loading events" }),
    ).resolves.toBeDefined();
  });

  it("shows an error that retries when the API fails", async () => {
    const api = serveCalendarApi();

    api.fail("The API answered 404");
    await renderCalendarRoute("/?layout.date=2026-03-01", { api });

    await expect(
      screen.findByText("The events could not be loaded"),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it("opens on today when the date in the link is not a date", async () => {
    await renderCalendarRoute("/?layout.date=2026-02-30");

    const today = new Date().toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });

    await expect(
      screen.findByRole("grid", { name: today }),
    ).resolves.toBeDefined();
  });

  it("says when the API holds no events at all", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { events: [], tags: [] },
    });

    await screen.findByRole("grid", { name: "March 2026" });

    expect(screen.getByText("No events yet")).toBeDefined();
    expect(
      screen.queryAllByRole("button", { name: /Conjunct|Transit/u }),
    ).toHaveLength(0);
  });
});
