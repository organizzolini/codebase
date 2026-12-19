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
  readCalendarEventsOpenKeys,
  readServedApi,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { readMetricTree } from "../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { BUILDER_WAIT } from "../../../../../../../testing/calendar/calendar-page";
import { createLevelsLink } from "../../../../../../../testing/metrics/calendar-links";
import { LayoutGroupsSpy } from "../../../../../../../testing/metrics/layout-groups-spy";
import { createLoadedMetrics } from "../../../../../../../testing/metrics/loaded-metrics";
import {
  CATALOG,
  renderWithCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";

import { LayoutDatabaseTotals } from "./layout-database-totals";

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

// The Totals are tested through the `/` route, the way the page uses them,
// with the mocked API's one small tree of metrics.
describe("totals layout", () => {
  describe("totals read their groups one level at a time", () => {
    const year = "/0:year_2026";

    it("draws each group's own card closed on first load, reading no events and no group order", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", { metrics: ["events"] }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );
      const group = await within(events).findByRole(
        "button",
        { name: /2026/u },
        BUILDER_WAIT,
      );
      const { calendarEvents, calendarEventsBatches, eventPages, groupPages } =
        readServedApi().requests;
      const groups = calendarEvents.filter((call) =>
        isCalendarEventsGroupCall(call),
      );

      expect(group.getAttribute("aria-expanded")).toBe("false");
      expect(within(events).queryByText("March 2026")).toBeNull();
      expect(groupPages).toHaveLength(0);
      expect(calendarEventsBatches).toBe(2);
      expect(groups).toHaveLength(1);
      expect(groups[0]?.grouping).toStrictEqual([["year"], ["month"]]);
      expect(groups[0]?.selection).toContainEqual({ metric: "events" });
      expect(eventPages).toHaveLength(0);
    });

    it("reads the subgroups of a card when it opens, and draws them inside it", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", { metrics: ["events"] }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );

      fireEvent.click(
        await within(events).findByRole("button", { name: /2026/u }),
      );

      await within(events).findByText("March 2026", {}, BUILDER_WAIT);

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"]]);
    });

    it("offers a Retry when a group's subgroups could not be read, and Retry reads only them again", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", { metrics: ["events"] }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );
      const group = await within(events).findByRole("button", {
        name: /2026/u,
      });

      readServedApi().fail("blip");
      fireEvent.click(group);

      await screen.findByText(
        /Some of the totals could not be loaded: .*blip/u,
      );
      readServedApi().recover();
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await within(events).findByText("March 2026", {}, BUILDER_WAIT);

      expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"], ["year_2026"]]);
    });

    it("shows the groups a link holds open, read with the first level", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", { metrics: ["events"], open: [year] }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );

      await within(events).findByText("March 2026", {}, BUILDER_WAIT);

      expect(readServedApi().requests.calendarEventsBatches).toBe(2);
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
        anchor: new Date("2026-03-01T12:00:00.000Z"),
        compare: false,
        grouping: [{ field: "year" }, { field: "month" }],
        loadedMetrics: createLoadedMetrics(),
        onNavigationChange: vi.fn<() => void>(),
        sort: undefined,
        timeZone: "America/New_York",
      };
      const properties = { ...loaded, tree: await readMetricTree(loaded) };
      const { rerender } = renderWithCatalog(
        <LayoutGroupsSpy onDispatch={onDispatch}>
          <LayoutDatabaseTotals {...properties} />
        </LayoutGroupsSpy>,
      );

      await screen.findByRole("button", { name: /2026/u }, BUILDER_WAIT);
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
          <LayoutDatabaseTotals {...properties} />
        </LayoutGroupsSpy>,
      );
      await act(async () => {
        await Promise.resolve();
      });

      expect(onDispatch).toHaveBeenCalledTimes(written);
      expect(readServedApi().requests.calendarEvents).toHaveLength(read);
    });

    it("shows each group's change against the period before when the link compares", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", {
          extra: "&layout.compare=true",
          group: [{ field: "weekday" }],
          metrics: ["events"],
        }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );
      const [group] = await within(events).findAllByTestId(
        "event-group-database-totals",
        {},
        BUILDER_WAIT,
      );

      if (group === undefined) {
        throw new Error("No group under Events");
      }

      expect(readServedApi().requests.calendarEventsBatches).toBe(2);
      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsGroupCall)
          .map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-30"],
        ["2026-01-30", "2026-02-28"],
      ]);
      // The first weekday, Wednesday: two events against none in the prior window.
      expect(within(group).getByTestId("totals-change").textContent).toContain(
        "+2",
      );
    });

    it("sends zero preview round-trips when Totals is grouped by parent tags", async () => {
      await renderCalendarRoute(
        createLevelsLink("totals", {
          group: [{ field: "tag:*", tags: ["aspect", "body"] }],
          metrics: ["events"],
        }),
      );

      const events = await screen.findByRole(
        "article",
        { name: "Events" },
        BUILDER_WAIT,
      );

      await within(events).findByText("Body", {}, BUILDER_WAIT);

      expect(readServedApi().requests.calendarEventsBatches).toBe(2);
      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsGroupCall,
        ),
      ).toHaveLength(1);
    });
  });

  it("shows a card for each default metric over the table's days", async () => {
    await renderCalendarRoute("/?layout=totals&layout.date=2026-03-04");

    await waitFor(() => {
      expect(screen.getAllByTestId("totals-card")).toHaveLength(
        CATALOG.defaults.totals.length,
      );
    }, BUILDER_WAIT);

    const events = screen.getByRole("article", { name: "Events" });

    expect(within(events).getByTestId("totals-value").textContent).toBe("2");
    expect(within(events).queryByTestId("totals-change")).toBeNull();
    expect(
      readServedApi().requests.calendarEvents.filter(
        isCalendarEventsTotalsCall,
      ),
    ).toHaveLength(1);
  });

  it("shows each metric's change when the link compares", async () => {
    await renderCalendarRoute(
      "/?layout=totals&layout.date=2026-03-04&layout.compare=true",
    );

    const events = await screen.findByRole(
      "article",
      { name: "Events" },
      BUILDER_WAIT,
    );

    await waitFor(() => {
      expect(
        within(events).getAllByTestId("totals-change")[0]?.textContent,
      ).toContain("vs 0");
    }, BUILDER_WAIT);
  });

  it("breaks each metric down by its top-level group only, until a group is toggled", async () => {
    await renderCalendarRoute(
      createLevelsLink("totals", { metrics: ["events"] }),
    );

    const events = await screen.findByRole(
      "article",
      { name: "Events" },
      BUILDER_WAIT,
    );
    const year = await within(events).findByRole(
      "button",
      { name: /2026/ },
      BUILDER_WAIT,
    );

    expect(year.getAttribute("aria-expanded")).toBe("false");
    expect(within(events).queryByText("March 2026")).toBeNull();

    fireEvent.click(year);

    await waitFor(() => {
      expect(within(events).getAllByText("March 2026").length).toBeGreaterThan(
        0,
      );
    }, BUILDER_WAIT);
  });

  it("nests an open group's subtotals in its card, shares the open group with the other metrics, with no sum line", async () => {
    await renderCalendarRoute(
      createLevelsLink("totals", {
        metrics: ["events", "unique-names"],
      }),
    );

    const events = await screen.findByRole(
      "article",
      { name: "Events" },
      BUILDER_WAIT,
    );

    fireEvent.click(
      await within(events).findByRole("button", { name: /2026/ }, BUILDER_WAIT),
    );

    await waitFor(() => {
      expect(within(events).getAllByText("March 2026").length).toBeGreaterThan(
        0,
      );
    }, BUILDER_WAIT);

    // Nesting shows by the cards alone: no sum line beside them.
    expect(within(events).queryByTestId("totals-sums-to")).toBeNull();

    // The open group is the table's too, so another metric's card opens it as well.
    const names = screen.getByRole("article", { name: "Unique names" });

    expect(
      within(names)
        .getByRole("button", { name: /2026/ })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("breaks a metric down by the table's groups, and opens and closes them", async () => {
    await renderCalendarRoute(
      createLevelsLink("totals", { metrics: ["events"] }),
    );

    const events = await screen.findByRole(
      "article",
      { name: "Events" },
      BUILDER_WAIT,
    );
    const group = await within(events).findByRole(
      "button",
      { name: /2026/ },
      BUILDER_WAIT,
    );

    fireEvent.click(group);

    await waitFor(() => {
      expect(
        within(events)
          .getByRole("button", { name: /2026/ })
          .getAttribute("aria-expanded"),
      ).toBe("true");
    }, BUILDER_WAIT);

    fireEvent.click(within(events).getByRole("button", { name: /2026/ }));

    await waitFor(() => {
      expect(
        within(events)
          .getByRole("button", { name: /2026/ })
          .getAttribute("aria-expanded"),
      ).toBe("false");
    }, BUILDER_WAIT);
  });
});
