import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import { installPageClock } from "../../testing/browser/page-clock";
import {
  readServedApi,
  serveCalendarApi,
} from "../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_ATTRIBUTES } from "../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  findMonthEvent,
  findMonthEvents,
  findToolbar,
  queryMonthEvent,
} from "../../testing/calendar/calendar-page";
import {
  dateParameter,
  dateRule,
  filteringParameter,
  filterRule,
  selectingParameter,
} from "../../testing/event-filters";
import {
  readLinkSearch,
  renderCalendarRoute,
} from "../../testing/render-route";
import { getRouter } from "../router";

import { Route } from "./index";

vi.mock(import("../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

describe("index", () => {
  beforeEach(() => {
    installPageClock();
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
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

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
      within(toolbar).getByRole("group", { name: "Settings" }).textContent,
    ).toBe("SettingsGlyphs");
  });

  it("fills the window under the toolbar on a wide screen, the month included, so no blank band shows below", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    await screen.findByTestId("layout-calendar-month");

    const section = document.querySelector("section");

    expect(section?.className).toContain("h-dvh");
    expect(section?.className).not.toContain("min-h-dvh");
  });

  it("grows past the window under compact query controls, so that the page scrolls behind the bar", async () => {
    const display = encodeURIComponent(JSON.stringify(["compact"]));
    await renderCalendarRoute(
      `/?${dateParameter("2026-03-01")}&display=${display}`,
    );

    await screen.findByTestId("layout-calendar-month");

    expect(document.querySelector("section")?.className).toContain("min-h-dvh");
  });

  it("draws the month's week bars in the same paint as the grid, from the load, with no event page read after it", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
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
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    const event = await findMonthEvent(/^Mars Conjunct Venus/u);

    expect(
      within(event).getByText(
        "Body / Mars; Body / Venus; Body Polarity / Benefic; Body Polarity / Malefic; Body Type / Planet; Kind / Aspect; Simple Aspect / Conjunction. Instant",
      ),
    ).toBeDefined();
    expect(event.closest("li")?.textContent).toContain("10:20");
  });

  it("tells a span apart from an instant by its derived duration", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    const [span] = await findMonthEvents(/^Mercury Retrograde/u);

    expect(span).toBeDefined();
    expect(
      within(span ?? document.body).getByText(
        "Body / Mercury; Body Type / Planet; Direction / Retrograde; Kind / Planetary. 22 days, 12 hours, 44 minutes",
      ),
    ).toBeDefined();
  });

  it("moves to the next month and reads its events", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

    await expect(
      screen.findByRole("grid", { name: "April 2026" }),
    ).resolves.toBeDefined();
    await expect(findMonthEvent(/^Mars Square Saturn/u)).resolves.toBeDefined();
  });

  it("offers the covered dates for a month outside the data", async () => {
    await renderCalendarRoute(`/?${dateParameter("2025-01-01")}`);

    await screen.findByRole("grid", { name: "January 2025" });

    // The month reads its groups, whose empty top facet then explains the days.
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
    await renderCalendarRoute(`/?${dateParameter("2030-01-01")}`);

    await screen.findByRole("grid", { name: "January 2030" });

    fireEvent.click(
      await screen.findByRole("button", { name: "Go to Jun 21, 2026" }),
    );

    await waitFor(() => {
      expect(queryMonthEvent(/^Sun Ingress Cancer/u)).not.toBeNull();
    }, BUILDER_WAIT);
  });

  it("says when a month inside the data holds no events", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-05-01")}`);

    await screen.findByRole("grid", { name: "May 2026" });

    // The month reads its groups, whose empty top facet then explains the days.
    await expect(
      screen.findByText("No events this month"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Outside the data")).toBeNull();
  });

  it("shows the link's dates over a skeleton while the API answers", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, {
      api: { hang: true },
      waitForLoad: false,
    });

    const skeleton = await screen.findByRole("status", {
      name: "Loading events",
    });

    expect(skeleton.textContent).toContain("MarchWeek 10Sun 1Mon 2");
  });

  it("shows an error that retries when the API fails", async () => {
    const api = serveCalendarApi();

    api.fail("The API answered 404");
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, { api });

    await expect(
      screen.findByText("The events could not be loaded"),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it("shows the error screen when the date in the link is not a date", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-02-30")}`);

    await expect(screen.findByRole("alert")).resolves.toBeDefined();
  });

  it("says when the API holds no events at all", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, {
      api: { attributes: [], events: [] },
    });

    await screen.findByRole("grid", { name: "March 2026" });

    expect(screen.getByText("No events yet")).toBeDefined();
    expect(
      screen.queryAllByRole("button", { name: /Conjunct|Transit/u }),
    ).toHaveLength(0);
  });

  it("refuses a column there is none of with colors on", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-01")}&${selectingParameter(["name", "shade"])}`,
    );

    const error = await screen.findByTestId("layout-error", {}, BUILDER_WAIT);

    expect(error.textContent).toContain(
      'selecting: No column, attribute or metric is named "shade".',
    );
  });

  it("opens a database without attributes on every event, naming none", async () => {
    const api = serveCalendarApi({ attributes: [], events: [] });

    await renderCalendarRoute("/", { api });
    await findToolbar();

    expect(Object.values(readLinkSearch()).filter(Boolean)).toStrictEqual([]);
    expect(screen.queryByText("This link could not be read")).toBeNull();
    expect(
      api.requests.calendarEvents.flatMap(({ filtering }) =>
        (Array.isArray(filtering) ? filtering : []).map(({ field }) => field),
      ),
    ).not.toContain("sign");
  });

  describe("the required bodies", () => {
    const attributes = FIXTURE_ATTRIBUTES.map((attribute) =>
      attribute.id === "body"
        ? { ...attribute, defaultValues: ["body-sun", "body-mercury"] }
        : attribute,
    );
    const day = dateRule("2026-03-01");

    it("start a link naming none on the default, in the link and in every read", async () => {
      await renderCalendarRoute(`/?${filteringParameter([day])}`, {
        api: { attributes },
      });

      await expect(
        findMonthEvents(/^Mercury Retrograde/u),
      ).resolves.not.toHaveLength(0);

      expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
      expect(readLinkSearch()["filtering"]).toMatchObject({
        rules: [day, filterRule("body", "IS", ["body-sun", "body-mercury"])],
      });

      const isFiltered = readServedApi().requests.calendarEvents.map((call) =>
        JSON.stringify(call).includes('"body-mercury"'),
      );

      expect(isFiltered.length).toBeGreaterThan(0);
      expect(isFiltered).not.toContain(false);
    });

    it("leave a link naming its own as it is", async () => {
      const mars = filterRule("body", "IS", ["body-mars"]);

      await renderCalendarRoute(`/?${filteringParameter([day, mars])}`, {
        api: { attributes },
      });

      await expect(
        findMonthEvent(/^Mars Conjunct Venus/u),
      ).resolves.toBeDefined();
      expect(readLinkSearch()["filtering"]).toStrictEqual({
        rules: [day, mars],
      });
    });
  });

  it("opens a partly filled database on the Signs view of its own attributes", async () => {
    await renderCalendarRoute("/", {
      api: {
        attributes: FIXTURE_ATTRIBUTES.filter(
          ({ id }) => id !== "body-mars" && id !== "simple-aspect",
        ),
      },
    });
    await findToolbar();

    expect(readLinkSearch()["grouping"]).toStrictEqual({
      facets: ["sign", "body"],
    });
  });

  it("explains a first load whose attributes cannot be read, and reads it again on Retry", async () => {
    const api = serveCalendarApi();

    api.fail("The events are unavailable.");
    await renderCalendarRoute("/", { api });

    await expect(screen.findByRole("alert")).resolves.toHaveProperty(
      "textContent",
      expect.stringContaining("The events are unavailable."),
    );

    serveCalendarApi();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(findToolbar()).resolves.toBeDefined();
    await waitFor(() => {
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.queryByTestId("layout-loading")).toBeNull();
    }, BUILDER_WAIT);
  });
});
