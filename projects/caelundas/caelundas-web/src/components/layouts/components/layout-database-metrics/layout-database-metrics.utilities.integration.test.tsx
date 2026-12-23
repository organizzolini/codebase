import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsGroupCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsDays,
  readCalendarEventsMetrics,
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findDisplayRow,
  findLayoutOption,
  pickCalendarLayout,
  readCalendarLayout,
} from "../../../../../testing/calendar/calendar-page";
import { filterGroup, tagRule } from "../../../../../testing/event-filters";
import { CATALOG } from "../../../../../testing/metrics/metric-catalog";
import { renderCalendarRoute } from "../../../../../testing/render-route";

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

// What each layout draws once its metrics have loaded.
const LOADED_TEST_ID = {
  charts: "metric-chart",
  totals: "totals-card",
} as const;

// The metric layouts are tested through the `/` route, the way the page uses
// them, with the mocked API's one small tree of metrics.
describe("metric layouts", () => {
  it.each([
    ["charts", "Charts"],
    ["totals", "Totals"],
  ] as const)(
    "opens the %s layout on the metrics of the date's month",
    async (view, label) => {
      await renderCalendarRoute(`/?layout=${view}&layout.date=2026-03-04`);

      await expect(
        screen.findByTestId(`layout-database-${view}`),
      ).resolves.toBeDefined();
      await expect(
        screen.findAllByTestId(LOADED_TEST_ID[view]),
      ).resolves.not.toHaveLength(0);
      await expect(readCalendarLayout()).resolves.toBe(label);

      const totals = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      );
      const group = readServedApi().requests.calendarEvents.find(
        isCalendarEventsGroupCall,
      );

      expect(totals).toHaveLength(1);
      expect(readCalendarEventsMetrics(totals[0]?.selection)).toStrictEqual([
        ...CATALOG.defaults[view],
      ]);
      expect(readCalendarEventsDays(totals[0]?.filtering)).toStrictEqual([
        "2026-03-01",
        "2026-03-31",
      ]);

      expect(group?.grouping?.length).toBeGreaterThan(0);
      expect(group?.selection).toStrictEqual(
        expect.arrayContaining(
          CATALOG.defaults[view].map((metric) =>
            metric === "duration" ? "total-duration" : metric,
          ),
        ),
      );
    },
    BUILDER_TEST.timeout,
  );

  it("lists Charts and Totals among the layouts, and opens them from the menu", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04");

    await expect(findLayoutOption("layout:charts")).resolves.toBeDefined();
    await expect(findLayoutOption("layout:totals")).resolves.toBeDefined();

    await pickCalendarLayout("Totals");

    await expect(
      screen.findByTestId("layout-database-totals"),
    ).resolves.toBeDefined();
    await expect(readCalendarLayout()).resolves.toBe("Totals");
  });

  it("lists the metrics in the Select strip, with no Page strip", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04");

    await screen.findByTestId("layout-database-charts");

    const strip = within(screen.getByRole("group", { name: "Select" }));

    expect(strip.getByText("Events")).toBeDefined();
    expect(strip.getByText("Unique names")).toBeDefined();
    expect(strip.getByText("Duration")).toBeDefined();
    expect(screen.queryByRole("group", { name: "Page" })).toBeNull();
    expect(screen.getByRole("group", { name: "Group" })).toBeDefined();
    expect(screen.getByRole("group", { name: "Sort" })).toBeDefined();
  });

  it("reads the metrics the link names, and drops the names it does not know", async () => {
    const metrics = encodeURIComponent('["SPANS","unknown-slug","events"]');

    await renderCalendarRoute(
      `/?layout=totals&layout.date=2026-03-04&select.metrics=${metrics}`,
    );

    await screen.findByTestId("layout-database-totals");

    await waitFor(() => {
      const totals = readServedApi().requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(readCalendarEventsMetrics(totals?.selection)).toStrictEqual([
        "progressive-events",
        "events",
      ]);
    });
  });

  it("still opens a link that names a metric by its old name", async () => {
    await renderCalendarRoute(
      "/?layout=totals&layout.date=2026-03-04&select.metrics=TOTAL_DURATION_MINUTES",
    );

    await screen.findByTestId("layout-database-totals");

    await waitFor(() => {
      const totals = readServedApi().requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(readCalendarEventsMetrics(totals?.selection)).toStrictEqual([
        "duration",
      ]);
    });

    expect(
      within(screen.getByRole("group", { name: "Select" })).getByText(
        "Duration",
      ),
    ).toBeDefined();
  });

  it("reads the catalog once, and lists every metric with its note", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04");
    await screen.findAllByTestId("metric-chart");

    expect(readServedApi().requests.catalog).toBe(1);
    expect(
      screen
        .getAllByTestId("metric-chart")
        .map((chart) =>
          within(chart).getByRole("region").getAttribute("aria-label"),
        ),
    ).toStrictEqual(["Events", "Unique names", "Duration"]);
  });

  it("fails the load when the catalog could not be read, and reads it again on retry", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04", {
      api: { catalogError: "The catalog is down" },
    });

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("The catalog is down");

    serveCalendarApi();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(
      screen.findAllByTestId("metric-chart", {}, BUILDER_WAIT),
    ).resolves.not.toHaveLength(0);
    expect(readServedApi().requests.catalog).toBe(1);
  });

  it.each(["charts", "totals"] as const)(
    "asks for the %s metrics under the Filter strip's rules",
    async (view) => {
      const filter = filterGroup(
        "and",
        tagRule("body", "is_any_of", ["body_planet_mars"]),
      );

      await renderCalendarRoute(
        `/?layout=${view}&layout.date=2026-03-04&filter=${encodeURIComponent(JSON.stringify(filter))}`,
      );
      await screen.findByTestId(`layout-database-${view}`);

      await waitFor(() => {
        const totals = readServedApi().requests.calendarEvents.filter(
          isCalendarEventsTotalsCall,
        );

        expect(totals.at(-1)?.filtering).toStrictEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: "body",
              values: ["body_planet_mars"],
            }),
          ]),
        );
      }, BUILDER_WAIT);
    },
    BUILDER_TEST.timeout,
  );

  it("removes a metric from the Select strip, and asks again for the rest", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04");
    await screen.findAllByTestId("metric-chart");

    fireEvent.click(screen.getByRole("button", { name: "Events options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      const totals = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      );

      expect(readCalendarEventsMetrics(totals.at(-1)?.selection)).toStrictEqual(
        ["unique-names", "duration"],
      );
    }, BUILDER_WAIT);
    await waitFor(() => {
      expect(
        within(screen.getByRole("group", { name: "Select" })).queryByText(
          "Events",
        ),
      ).toBeNull();
    }, BUILDER_WAIT);
  });

  it("compares with the period before when the Display menu says so", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04");
    await screen.findAllByTestId("metric-chart");

    fireEvent.click(await findDisplayRow("Compare to previous period"));

    await waitFor(() => {
      const totals = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      );

      expect(readCalendarEventsDays(totals.at(-1)?.filtering)).toStrictEqual([
        "2026-01-29",
        "2026-02-28",
      ]);
    }, BUILDER_WAIT);

    // One more totals call (for the previous period), cached current period reused; catalog not read again.
    expect(
      readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      ),
    ).toHaveLength(2);
    expect(readServedApi().requests.catalog).toBe(1);
  });

  it("compares from the start when the link says so", async () => {
    await renderCalendarRoute(
      "/?layout=totals&layout.date=2026-03-04&layout.compare=true",
    );
    await screen.findAllByTestId("totals-card");

    expect(
      readServedApi()
        .requests.calendarEvents.filter(isCalendarEventsTotalsCall)
        .map((call) => readCalendarEventsDays(call.filtering)),
    ).toStrictEqual([
      ["2026-03-01", "2026-03-31"],
      ["2026-01-29", "2026-02-28"],
    ]);
  });

  it("offers the comparison on the metric layouts only", async () => {
    await renderCalendarRoute("/?layout=table&layout.date=2026-03-04");

    await findDisplayRow("Colors");

    expect(screen.queryByText("Compare to previous period")).toBeNull();
  });

  it("registers the metrics' groups, so a pill can expand them all, none being open", async () => {
    await renderCalendarRoute(
      `/?layout=charts&layout.date=2026-03-04&filter=${encodeURIComponent(JSON.stringify(filterGroup("and")))}`,
    );
    await screen.findAllByTestId("metric-chart");

    const group = await screen.findByRole("group", { name: "Group" });

    fireEvent.click(
      within(group).getByRole("button", { name: "Tags options" }),
    );

    await expect(
      screen.findByRole("menuitem", { name: "Expand all" }, BUILDER_WAIT),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("menuitem", { name: "Collapse all" })).toBeNull();
  });

  it("fails the load when the metrics could not be read, and loads again on retry", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04", {
      api: { metricsError: "The metrics are down" },
    });

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("The metrics are down");

    serveCalendarApi();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(
      screen.findAllByTestId("metric-chart", {}, BUILDER_WAIT),
    ).resolves.not.toHaveLength(0);
    expect(
      readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      ),
    ).toHaveLength(1);
  });

  it.each(["charts", "totals"] as const)(
    "sends the %s the one metrics request of the load, and none after the page has settled",
    async (view) => {
      await renderCalendarRoute(`/?layout=${view}&layout.date=2026-03-04`);
      await screen.findAllByTestId(LOADED_TEST_ID[view]);
      // Settled: the groups are read, and then a while passes with no more reads.
      await waitFor(() => {
        expect(readServedApi().requests.calendarEvents.length).toBeGreaterThan(
          0,
        );
      }, BUILDER_WAIT);
      await act(async () => {
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });
      });

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsTotalsCall,
        ),
      ).toHaveLength(1);
      expect(readServedApi().requests.catalog).toBe(1);
    },
    BUILDER_TEST.timeout,
  );

  it("shows the Totals' skeleton, with none of the Charts' numbers, until the Totals' own load lands", async () => {
    let release: (() => void) | undefined;
    const gate = new Promise<boolean>((resolve) => {
      release = () => {
        resolve(true);
      };
    });
    const metrics = encodeURIComponent('["events","first-start"]');

    await renderCalendarRoute(
      `/?layout=charts&layout.date=2026-03-04&select.metrics=${metrics}`,
      {
        api: { metricsGate: gate },
      },
    );
    await screen.findAllByTestId("metric-chart");

    expect(
      readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      ),
    ).toHaveLength(1);

    await pickCalendarLayout("Totals");

    // The Totals' read is held, so this state is certain, not timed.
    await waitFor(() => {
      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsTotalsCall,
        ),
      ).toHaveLength(2);
    }, BUILDER_WAIT);
    await waitFor(() => {
      expect(
        screen.getAllByTestId("skeleton-total-card").length,
      ).toBeGreaterThan(0);
    });

    expect(screen.queryByTestId("totals-card")).toBeNull();
    expect(screen.queryByTestId("metric-chart")).toBeNull();

    release?.();

    await expect(
      screen.findAllByTestId("totals-card", {}, BUILDER_WAIT),
    ).resolves.toHaveLength(2);

    const totals = readServedApi().requests.calendarEvents.filter(
      isCalendarEventsTotalsCall,
    );

    expect(readCalendarEventsMetrics(totals[0]?.selection)).toStrictEqual([
      "events",
    ]);
    expect(readCalendarEventsMetrics(totals[1]?.selection)).toStrictEqual([
      "events",
      "first-start",
    ]);
  });

  it("shows the Totals' skeleton, not the month, from the moment it is picked until its load lands", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04");
    await screen.findByRole("grid", { name: "March 2026" });

    await pickCalendarLayout("Totals");

    await waitFor(() => {
      expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
    });

    expect(screen.queryByTestId("totals-card")).toBeNull();
    expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
    await expect(
      screen.findAllByTestId("totals-card", {}, BUILDER_WAIT),
    ).resolves.not.toHaveLength(0);
    expect(
      readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      ),
    ).toHaveLength(1);
  });

  it("shows the skeleton of the layout while the first load runs", async () => {
    await renderCalendarRoute("/?layout=charts&layout.date=2026-03-04", {
      api: { hang: true },
      waitForLoad: false,
    });

    await expect(screen.findByRole("status")).resolves.toBeDefined();
    expect(screen.getByRole("status").dataset["layout"]).toBe("bars");
  });
});
