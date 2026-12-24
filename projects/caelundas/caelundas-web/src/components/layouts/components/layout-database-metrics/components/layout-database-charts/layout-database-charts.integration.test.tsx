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
  readCalendarEventsOpenKeys,
  readServedApi,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { readMetricTree } from "../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findToolbar,
  pickCalendarLayout,
} from "../../../../../../../testing/calendar/calendar-page";
import {
  dateParameter,
  monthParameter,
} from "../../../../../../../testing/event-filters";
import { createLevelsLink } from "../../../../../../../testing/metrics/calendar-links";
import { LayoutGroupsSpy } from "../../../../../../../testing/metrics/layout-groups-spy";
import { createLoadedMetrics } from "../../../../../../../testing/metrics/loaded-metrics";
import { renderWithCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";
import { LayoutGroupsProvider } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider";

import { LayoutDatabaseCharts } from "./layout-database-charts";

import type { MetricLayoutProperties } from "../../layout-database-metrics.types";

// Each test renders the whole route or a shared provider, which a loaded
// continuous integration runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

function createProperties(): MetricLayoutProperties {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    grouping: [["year"], ["month"]],
    loadedMetrics: createLoadedMetrics(),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    tree: null,
  };
}

/**
 * The first of the chart's bars as buttons that has the name, once it is drawn.
 */
async function findBar(name: string): Promise<HTMLElement> {
  const [bar] = await screen.findAllByRole("button", { name }, BUILDER_WAIT);

  if (bar === undefined) {
    throw new Error(`No bar named ${name}`);
  }

  return bar;
}

/**
 * A facet's ellipsis button on the toolbar's strips, by its name.
 */
async function findFacetMenu(name: string): Promise<HTMLElement> {
  const strip = await within(await findToolbar()).findByRole(
    "group",
    { name: "Group" },
    BUILDER_WAIT,
  );

  return within(strip).findByRole("button", { name }, BUILDER_WAIT);
}

describe("charts layout", () => {
  describe("charts read their groups one level at a time", () => {
    const year = "/0:year_2026";

    it("draws the top-level bars only on first load, reading no events and no group order", async () => {
      await renderCalendarRoute(createLevelsLink("charts"));

      const bar = await findBar("2026: 4");
      const { calendarEvents } = readServedApi().requests;
      const groups = calendarEvents.filter((call) =>
        isCalendarEventsGroupCall(call),
      );

      expect(bar.getAttribute("aria-expanded")).toBe("false");
      expect(
        screen.queryAllByRole("button", { name: /^March 2026:/u }),
      ).toHaveLength(0);
      expect(calendarEvents).toHaveLength(3);
      expect(groups).toHaveLength(1);
      expect(groups[0]?.grouping).toStrictEqual([["year"]]);
      expect(groups[0]?.selection).toContainEqual("events");
    });

    it("reads the subgroups of a bar when it opens, and draws them in its place", async () => {
      await renderCalendarRoute(createLevelsLink("charts"));

      fireEvent.click(await findBar("2026: 4"));

      await findBar("March 2026: 3");

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"]]);
      expect(screen.queryAllByRole("button", { name: /^2026:/u })).toHaveLength(
        0,
      );
    });

    it("shows the groups a link holds open, read with the first level", async () => {
      await renderCalendarRoute(createLevelsLink("charts", { open: [year] }));

      await findBar("March 2026: 3");

      expect(readServedApi().requests.calendarEvents).toHaveLength(4);
      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"]]);
    });

    it("renders without writing the open groups again on a rerender that changes nothing", async () => {
      serveCalendarApi();

      const onDispatch = vi.fn<() => void>();
      const loaded = {
        ...createProperties(),
        grouping: [["year"], ["month"]],
      };
      const properties = { ...loaded, tree: await readMetricTree(loaded) };
      const { rerender } = renderWithCatalog(
        <LayoutGroupsSpy onDispatch={onDispatch}>
          <LayoutDatabaseCharts {...properties} />
        </LayoutGroupsSpy>,
      );

      await findBar("2026: 4");
      // The loaded group registers in an effect after it draws, so the count is taken once it has.
      await waitFor(() => {
        expect(onDispatch).toHaveBeenCalledWith(
          expect.objectContaining({
            groupIds: [year],
            type: "register",
          }),
        );
      });

      const written = onDispatch.mock.calls.length;
      const read = readServedApi().requests.calendarEvents.length;

      rerender(
        <LayoutGroupsSpy onDispatch={onDispatch}>
          <LayoutDatabaseCharts {...properties} />
        </LayoutGroupsSpy>,
      );
      await act(async () => {
        await Promise.resolve();
      });

      expect(onDispatch).toHaveBeenCalledTimes(written);
      expect(readServedApi().requests.calendarEvents).toHaveLength(read);
    });

    it("offers a Retry when a group's subgroups could not be read, and Retry reads only them again", async () => {
      await renderCalendarRoute(
        createLevelsLink("charts", { metrics: ["events"] }),
      );

      const bar = await findBar("2026: 4");

      readServedApi().fail("blip");
      fireEvent.click(bar);

      await screen.findByText(
        /Some of the charts could not be loaded: .*blip/u,
      );
      readServedApi().recover();
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await findBar("March 2026: 3");

      expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"], ["year_2026"]]);
    });

    it("measures the period before when the link compares", async () => {
      await renderCalendarRoute(
        createLevelsLink("charts", {
          extra: "&display=%5B%22colors%22%2C%22compare%22%5D",
          group: [["weekday"]],
          metrics: ["events"],
        }),
      );

      await waitFor(() => {
        expect(readServedApi().requests.calendarEvents.length).toBeGreaterThan(
          0,
        );
      }, BUILDER_WAIT);

      await expect(
        screen.findAllByTestId("chart-bar-row", {}, BUILDER_WAIT),
      ).resolves.not.toHaveLength(0);

      const groups = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsGroupCall,
      );

      expect(readServedApi().requests.calendarEvents).toHaveLength(5);
      expect(groups).toHaveLength(2);
      expect(
        groups.map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-30"],
        ["2026-01-30", "2026-02-28"],
      ]);
      expect(groups[0]?.selection).toContainEqual("events");
    });

    it("sends zero preview calls for leaf tags on Charts", async () => {
      await renderCalendarRoute(
        createLevelsLink("charts", {
          group: [["body"]],
          metrics: ["events"],
        }),
      );

      await findBar("Venus: 2");

      // Every Body value in FIXTURE_TAGS is a leaf tag with no child tags, so no preview batch is sent.
      expect(readServedApi().requests.calendarEvents).toHaveLength(3);
      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsGroupCall,
        ),
      ).toHaveLength(1);
    });

    it("previews groupable parent tags on Charts via the route loader facets", async () => {
      await renderCalendarRoute(
        createLevelsLink("charts", {
          group: [["planetary", "aspect", "body", "sign", "element"]],
          metrics: ["events"],
        }),
      );

      await findBar("Body: 4");

      expect(readServedApi().requests.calendarEvents).toHaveLength(8);
      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .slice(1)
          .map((call) => call.grouping),
      ).toStrictEqual([
        [["aspect"]],
        [["body"]],
        [["element"]],
        [["planetary"]],
        [["sign"]],
      ]);
    });
  });

  it(
    "draws a chart of the default metrics on the route",
    async () => {
      await renderCalendarRoute(
        `/?layout=charts&${monthParameter("2026-03-04")}`,
      );

      await expect(
        screen.findAllByTestId("metric-chart", {}, BUILDER_WAIT),
      ).resolves.toHaveLength(3);
      await expect(
        screen.findByRole("heading", { name: "Duration" }),
      ).resolves.toBeDefined();
    },
    BUILDER_TEST.timeout,
  );

  it(
    "cycles a chart's sort button through the Sort strip: ascending, descending, then removed",
    async () => {
      await renderCalendarRoute(
        `/?layout=charts&${monthParameter("2026-03-04")}`,
      );

      const toolbar = await findToolbar();
      const button = await screen.findByRole(
        "button",
        { name: "Sort by Events: not sorted" },
        BUILDER_WAIT,
      );

      fireEvent.click(button);

      await expect(
        screen.findByRole("button", { name: "Sort by Events: ascending" }),
      ).resolves.toBeDefined();
      expect(within(toolbar).getAllByText("Events").length).toBeGreaterThan(0);

      fireEvent.click(
        screen.getByRole("button", { name: "Sort by Events: ascending" }),
      );

      await expect(
        screen.findByRole("button", { name: "Sort by Events: descending" }),
      ).resolves.toBeDefined();

      fireEvent.click(
        screen.getByRole("button", { name: "Sort by Events: descending" }),
      );

      await expect(
        screen.findByRole("button", { name: "Sort by Events: not sorted" }),
      ).resolves.toBeDefined();
    },
    BUILDER_TEST.timeout,
  );

  it(
    "orders every chart by a sort, even one by a metric no chart shows",
    async () => {
      const group = encodeURIComponent(JSON.stringify([["month"]]));
      const sort = encodeURIComponent(
        JSON.stringify([{ field: "count", order: "ASCENDING" }]),
      );

      await renderCalendarRoute(
        `/?layout=charts&${dateParameter("2026-03-01", "2026-03-30")}&group=${group}&select=${encodeURIComponent('["unique-names"]')}&sort=${sort}`,
      );

      await screen.findAllByRole("button", { name: /2026:/u }, BUILDER_WAIT);

      const counts = screen
        .getAllByRole("button", { name: /^\w+ 2026:/u })
        .map((bar) => Number(bar.getAttribute("aria-label")?.split(": ")[1]));

      expect(counts.length).toBeGreaterThan(1);
      expect(counts).toStrictEqual(counts.toSorted((a, b) => a - b));
      expect(
        readCalendarEventsMetrics(
          readServedApi().requests.calendarEvents.findLast(
            isCalendarEventsTotalsCall,
          )?.selection,
        ),
      ).toContain("events");
    },
    BUILDER_TEST.timeout,
  );

  it(
    "draws only the top-level groups until one opens, then keeps that across layouts",
    async () => {
      await renderCalendarRoute(createLevelsLink("charts"));

      await findBar("2026: 4");

      expect(
        screen.queryAllByRole("button", { name: "March 2026: 3" }),
      ).toHaveLength(0);

      fireEvent.click(await findBar("2026: 4"));

      await findBar("March 2026: 3");

      expect(screen.queryAllByRole("button", { name: "2026: 4" })).toHaveLength(
        0,
      );

      await pickCalendarLayout("Table");
      await pickCalendarLayout("Charts");

      await findBar("March 2026: 3");
    },
    BUILDER_TEST.timeout,
  );

  it(
    "draws the bars by the Group strip's first level, and keeps them when the second is removed",
    async () => {
      await renderCalendarRoute(createLevelsLink("charts"));

      const bar = await findBar("2026: 4");

      // The first level is the bars, read alone: the second is read beneath each when it opens.
      expect(bar.getAttribute("aria-expanded")).toBe("false");
      expect(
        readServedApi().requests.calendarEvents.findLast(
          isCalendarEventsGroupCall,
        )?.grouping,
      ).toStrictEqual([["year"]]);

      fireEvent.click(await findFacetMenu("Start / Month options"));
      fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.findLast(
            isCalendarEventsGroupCall,
          )?.grouping,
        ).toStrictEqual([["year"]]);
      }, BUILDER_WAIT);
      await findBar("2026: 4");
    },
    BUILDER_TEST.timeout,
  );

  it(
    "reads the facets' Collapse all and Expand all from the groups open: none until one is",
    async () => {
      await renderCalendarRoute(createLevelsLink("charts"));
      await findBar("2026: 4");

      fireEvent.click(await findFacetMenu("Start / Year options"));
      await screen.findByRole("menuitem", { name: "Expand all" });

      expect(
        screen.queryByRole("menuitem", { name: "Collapse all" }),
      ).toBeNull();

      fireEvent.keyDown(document.body, { key: "Escape" });
      fireEvent.click(await findBar("2026: 4"));
      await findBar("March 2026: 3");

      fireEvent.click(await findFacetMenu("Start / Year options"));

      await expect(
        screen.findByRole("menuitem", { name: "Collapse all" }),
      ).resolves.toBeDefined();
    },
    BUILDER_TEST.timeout,
  );

  it(
    "keeps a group opened in the chart across layouts, drawing no button for it in the Group strip",
    async () => {
      await renderCalendarRoute(createLevelsLink("charts"));

      fireEvent.click(await findBar("2026: 4"));
      await findBar("March 2026: 3");

      // The strip draws no button for the opened group.
      expect(screen.queryByRole("button", { name: "2026 options" })).toBeNull();

      await pickCalendarLayout("Table");
      await screen.findByTestId("layout-database-table");
      await pickCalendarLayout("Charts");
      await findBar("March 2026: 3");
    },
    BUILDER_TEST.timeout,
  );

  it(
    "shares which groups are open with every layout under one provider",
    async () => {
      serveCalendarApi();

      // Each chart list draws a tree read for it alone, so the two lists share no tree.
      const properties = createProperties();
      const first = await readMetricTree(properties);
      const second = await readMetricTree(properties);

      renderWithCatalog(
        <LayoutGroupsProvider>
          <LayoutDatabaseCharts
            {...properties}
            tree={first}
          />
          <LayoutDatabaseCharts
            {...properties}
            tree={second}
          />
        </LayoutGroupsProvider>,
      );

      await screen.findAllByRole("button", { name: "2026: 4" });

      for (const year of screen
        .getAllByRole("button", { name: "2026: 4" })
        .slice(0, 1)) {
        fireEvent.click(year);
      }

      await waitFor(() => {
        expect(
          screen.queryAllByRole("button", { name: "2026: 4" }),
        ).toHaveLength(0);
      }, BUILDER_WAIT);

      expect(
        screen.getAllByRole("button", { name: "March 2026: 3" }),
      ).toHaveLength(2);
    },
    BUILDER_TEST.timeout,
  );
});
