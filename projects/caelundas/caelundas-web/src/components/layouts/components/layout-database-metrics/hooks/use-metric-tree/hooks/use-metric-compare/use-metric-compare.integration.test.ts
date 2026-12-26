import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { BUILDER_WAIT } from "../../../../../../../../../testing/calendar/calendar-page";
import {
  monthParameter,
  selectingParameter,
  sortingParameter,
} from "../../../../../../../../../testing/event-filters";
import {
  navigateCalendarRoute,
  readLinkSearch,
  renderCalendarRoute,
} from "../../../../../../../../../testing/render-route";

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

const GROUP = encodeURIComponent(JSON.stringify({ levels: ["body"] }));
const API = { api: { compareOnlyGroups: true, groupsLikeMetrics: true } };

/**
 * A link to the layout over the mocked tree, comparing to the days before, with the metrics and the sort given.
 */
function link(
  layout: string,
  metrics: readonly string[],
  sort?: readonly object[],
): string {
  const order = sort === undefined ? "" : `&${sortingParameter(sort)}`;

  return `/?layout=${layout}&${monthParameter("2026-03-04")}&display=%5B%22colors%22%2C%22compare%22%5D&grouping=${GROUP}&${selectingParameter(metrics)}${order}`;
}

/**
 * The names of the bars the first chart lists, such as `Alpha: 6`.
 */
function readBars(): string[] {
  return within(screen.getAllByTestId("metric-chart")[0] ?? document.body)
    .queryAllByTestId("chart-bar-row")
    .map((bar) => bar.textContent);
}

// The mocked API answers Azure as the real one answers a group only the days before had: no events now, its earlier values compared, placed by key among the others.
describe("compare-only groups", () => {
  afterEach(() => {
    cleanup();
  });

  it("draws the group with no events now, in the API's order", async () => {
    await renderCalendarRoute(link("charts", ["events"]), API);

    await waitFor(() => {
      expect(readBars().length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    expect(readBars()).toStrictEqual(["Alpha: 6", "Azure: 0", "Beta: 4"]);
  });

  it("keeps the API's order under a sort that is not a metric", async () => {
    await renderCalendarRoute(
      link("charts", ["events"], [{ field: "name", order: "DESCENDING" }]),
      API,
    );

    await waitFor(() => {
      expect(readBars().length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    expect(readBars()).toStrictEqual(["Alpha: 6", "Azure: 0", "Beta: 4"]);
  });

  it.each(["ASCENDING", "DESCENDING"] as const)(
    "sorts a group with no value for a metric last under a %s metric sort",
    async (direction) => {
      await renderCalendarRoute(
        link(
          "totals",
          ["events", "first-start"],
          [{ field: "first-start", order: direction }],
        ),
        API,
      );

      const start = await screen.findByRole(
        "article",
        { name: "First start" },
        BUILDER_WAIT,
      );

      await waitFor(() => {
        expect(
          within(start).getAllByTestId("event-group-database-totals").length,
        ).toBeGreaterThan(0);
      }, BUILDER_WAIT);

      const names = within(start)
        .getAllByTestId("event-group-database-totals")
        .map((card) => card.querySelector(".truncate")?.textContent);

      expect(names).toStrictEqual(["Alpha", "Beta", "Azure"]);
    },
  );

  it("asks for no comparison while grouped by a date, and asks again once the date goes", async () => {
    const dated = encodeURIComponent(JSON.stringify({ levels: ["end-day"] }));

    await renderCalendarRoute(
      `/?layout=charts&${monthParameter("2026-03-04")}&display=%5B%22colors%22%2C%22compare%22%5D&grouping=${dated}&${selectingParameter(["events"])}`,
      API,
    );

    await waitFor(() => {
      expect(readServedApi().requests.calendarEvents.length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    // Date-grouped reads send only the current period (no shifted previous-period companion call).
    const beforeNavigation = readServedApi().requests.calendarEvents.length;

    expect(
      readServedApi().requests.calendarEvents.filter(
        (call) =>
          Array.isArray(call.filtering) &&
          call.filtering.some(
            (item) =>
              item.field === "date" &&
              (item.values?.[0] ?? "2026-03-01") < "2026-03-01",
          ),
      ),
    ).toHaveLength(0);

    await navigateCalendarRoute(
      `/?layout=charts&${monthParameter("2026-03-04")}&display=%5B%22colors%22%2C%22compare%22%5D&grouping=${GROUP}&${selectingParameter(["events"])}`,
    );

    await waitFor(() => {
      expect(
        readServedApi()
          .requests.calendarEvents.slice(beforeNavigation)
          .some(
            (call) =>
              Array.isArray(call.filtering) &&
              call.filtering.some(
                (item) =>
                  item.field === "date" &&
                  (item.values?.[0] ?? "2026-03-01") < "2026-03-01",
              ),
          ),
      ).toBe(true);
    }, BUILDER_WAIT);

    expect(readLinkSearch()).toMatchObject({ display: ["colors", "compare"] });
  });

  it("shows a dash for a metric the group has no value for", async () => {
    await renderCalendarRoute(link("totals", ["events", "first-start"]), API);

    const start = await screen.findByRole(
      "article",
      { name: "First start" },
      BUILDER_WAIT,
    );

    await waitFor(() => {
      expect(within(start).getAllByText("Azure").length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    const azure = within(start)
      .getAllByTestId("event-group-database-totals")
      .find((card) => card.textContent.startsWith("Azure"));

    expect(
      within(azure ?? document.body).getAllByTitle("–").length,
    ).toBeGreaterThan(0);
  });
});
