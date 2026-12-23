import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  readCalendarEventsOpenKeys,
  readServedApi,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../../../../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  findToolbar,
} from "../../../../../../../testing/calendar/calendar-page";
import {
  filterGroup,
  filterLink,
  tagRule,
} from "../../../../../../../testing/event-filters";
import {
  readOpenLink,
  renderCalendarRoute,
} from "../../../../../../../testing/render-route";
import { getRangeDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

// Tested through the `/` route, as the page uses it; each test needs seconds on a loaded runner.
vi.setConfig({ testTimeout: 30_000 });

/** The table rows holding an event, which hold one cell's content for each column. */
function eventRows(): HTMLElement[] {
  return [
    ...new Set(
      screen
        .queryAllByTestId("event-database")
        .flatMap((cell) => cell.closest("tr") ?? []),
    ),
  ];
}

/**
 * The link of a table grouped by year, then month, over March 2026, with the groups it holds open.
 */
function levelsLink(open: readonly string[] = []): string {
  const group = encodeURIComponent(
    JSON.stringify([{ field: "year" }, { field: "month" }]),
  );
  const opened =
    open.length === 0
      ? ""
      : `&open=${encodeURIComponent(JSON.stringify(open))}`;

  return `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${group}${opened}`;
}

/**
 * The names of the events the table lists, in order.
 */
async function readEventNames(): Promise<string[]> {
  // The table opens no group at first, so the one year group is opened here.
  const table = await screen.findByTestId("layout-database-table");
  const header = await within(table).findByRole("button", { name: /2026/u });

  if (header.getAttribute("aria-expanded") === "false") {
    fireEvent.click(header);
  }

  await screen.findAllByTestId("event-database");

  return eventRows().map((row) => row.textContent);
}

/**
 * The table's address for the seeded March, one group, a duration column, and the sorts as a JSON search parameter.
 */
function tableLink(sort: unknown, columns = ["name", "duration"]): string {
  const group = encodeURIComponent(JSON.stringify([{ field: "year" }]));

  return `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${group}&select.columns=${encodeURIComponent(JSON.stringify(columns))}&sort=${encodeURIComponent(JSON.stringify(sort))}`;
}

describe("table layout", () => {
  it("shows a duration for each event, and Instant for one that lasts no time", async () => {
    await renderCalendarRoute(
      tableLink([{ field: "name", order: "ASCENDING" }]),
    );

    const names = await readEventNames();

    expect(names.some((name) => name.includes("Instant"))).toBe(true);
    expect(
      names.find((name) => name.includes("Mercury Retrograde")),
    ).not.toContain("Instant");
  });

  it("orders the events inside a group by duration, longest first when descending", async () => {
    await renderCalendarRoute(
      tableLink([{ field: "duration", order: "DESCENDING" }]),
    );

    const names = await readEventNames();

    expect(names[0]).toContain("Mercury Retrograde");
  });

  it("orders the events inside a group by duration, longest last when ascending", async () => {
    await renderCalendarRoute(
      tableLink([{ field: "duration", order: "ASCENDING" }]),
    );

    const names = await readEventNames();

    expect(names.at(-1)).toContain("Mercury Retrograde");
  });

  it("offers a sort by Duration only while the Duration column is selected", async () => {
    await renderCalendarRoute(
      tableLink([{ field: "name", order: "ASCENDING" }], ["name"]),
    );
    await readEventNames();

    const strip = await within(await findToolbar()).findByRole("group", {
      name: "Sort",
    });

    fireEvent.click(within(strip).getByRole("button", { name: "Sort" }));

    fireEvent.click(await screen.findByRole("treeitem", { name: /Metrics/u }));

    await waitFor(() => {
      expect(screen.getByRole("treeitem", { name: /Name/u })).toBeDefined();
    });

    expect(screen.queryByRole("treeitem", { name: /Duration/u })).toBeNull();
  });

  it("leaves the loading state for the default grouping when the link names none", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
    );

    const table = await screen.findByTestId("layout-database-table");

    await within(table).findAllByRole("button", { expanded: false });

    expect(table.getAttribute("aria-busy")).toBeNull();
    expect(
      readServedApi().requests.calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      ),
    ).toHaveLength(1);
  });

  describe("table reads its groups one level at a time", () => {
    const year = "/0:year_2026";

    it("shows the first level closed on load, with no events and no deeper level read", async () => {
      await renderCalendarRoute(levelsLink());

      const table = await screen.findByTestId("layout-database-table");
      const header = await within(table).findByRole("button", {
        name: /2026/u,
      });
      const { calendarEvents } = readServedApi().requests;
      const layoutCalls = calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

      expect(header.getAttribute("aria-expanded")).toBe("false");
      expect(eventRows()).toHaveLength(0);
      expect(
        within(table).queryByRole("button", { name: /March/u }),
      ).toBeNull();
      expect(layoutCalls).toHaveLength(1);
      expect(layoutCalls[0]?.grouping).toStrictEqual([["year"]]);
      expect(layoutCalls[0]?.selection).toContainEqual("name");
    });

    it("sends no grouped event read of its own, and takes the strip's totals from the top level", async () => {
      await renderCalendarRoute(levelsLink());

      const strip = await screen.findByTestId("page-strip");

      await within(screen.getByTestId("layout-database-table")).findByRole(
        "button",
        {
          name: /2026/u,
        },
      );

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        ),
      ).toHaveLength(0);
      // The one year group is the top level's whole total.
      expect(strip.textContent).toBe("Page1 to 1 of 1");
    });

    it("reads every level beneath the top at once on Expand all, and opens the groups it brings in, in the link too", async () => {
      await renderCalendarRoute(levelsLink());

      const table = await screen.findByTestId("layout-database-table");

      await within(table).findByRole("button", { name: /2026/u });
      fireEvent.click(
        await screen.findByRole("button", { name: /Year options/u }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );
      await within(table).findByRole("button", { name: /March/u });

      expect(
        readServedApi().requests.calendarEvents.some((call) =>
          readCalendarEventsOpenKeys(call.filtering).includes("year_2026"),
        ),
      ).toBe(true);

      fireEvent.click(
        await screen.findByRole("button", { name: /Month options/u }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      await screen.findAllByTestId("event-database");

      expect(readOpenLink()).toStrictEqual(
        expect.arrayContaining([year, expect.stringContaining(`${year}/1:`)]),
      );
      expect(
        readServedApi().requests.calendarEvents.some(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes("year_2026"),
        ),
      ).toBe(true);
    });

    it("writes Expand all and then Collapse all to the link's open groups", async () => {
      await renderCalendarRoute(levelsLink());

      const table = await screen.findByTestId("layout-database-table");

      await within(table).findByRole("button", { name: /2026/u });
      fireEvent.click(
        await screen.findByRole("button", { name: /Year options/u }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );
      await within(table).findByRole("button", { name: /March/u });

      expect(readOpenLink()).toStrictEqual([year]);

      fireEvent.click(
        await screen.findByRole("button", { name: /Year options/u }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Collapse all" }),
      );

      await waitFor(() => {
        expect(readOpenLink()).toStrictEqual([]);
      });
    });

    it("keeps a group opened on one page of the top level open in the link when the strip moves to another page", async () => {
      const days = encodeURIComponent(JSON.stringify([{ field: "day" }]));

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${days}&limit=1`,
      );

      const table = await screen.findByTestId("layout-database-table");
      const [first = table] = await within(table).findAllByRole("button", {
        expanded: false,
      });

      fireEvent.click(first);
      await screen.findAllByTestId("event-database");

      const opened = readOpenLink();

      expect(opened).toHaveLength(1);

      fireEvent.click(await screen.findByRole("button", { name: "Next page" }));
      await waitFor(() => {
        expect(eventRows()).toHaveLength(0);
      });
      await within(table).findAllByRole("button", { expanded: false });

      expect(readOpenLink()).toStrictEqual(opened);
    });

    it("keeps the strip on the last totals while the next page's top level is read, then shows the new ones", async () => {
      const days = encodeURIComponent(JSON.stringify([{ field: "day" }]));

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${days}&limit=1`,
        { api: { delay: 400 } },
      );

      const strip = await screen.findByTestId("page-strip");
      const before = strip.textContent;

      await within(screen.getByTestId("layout-database-table")).findAllByRole(
        "button",
        {
          expanded: false,
        },
      );
      fireEvent.click(await screen.findByRole("button", { name: "Next page" }));

      // The next top level is still pending: the strip stays, with the last totals.
      expect(screen.getByTestId("page-strip").textContent).toBe(before);
      expect(screen.queryByTestId("layout-empty")).toBeNull();

      await waitFor(() => {
        expect(screen.getByTestId("page-strip").textContent).not.toBe(before);
      });
    });

    it("names no empty days from a stale total of none once the filters are cleared, while the next top level is read", async () => {
      await renderCalendarRoute(
        `${filterLink(
          "2026-04-01",
          filterGroup(
            "and",
            tagRule("body", "is_any_of", ["body_planet_mercury"]),
          ),
        )}&layout=table`,
        { api: { delay: 400 } },
      );

      fireEvent.click(
        await screen.findByRole("button", { name: "Clear filters" }),
      );

      // The cleared load's top level is pending: its notice may not come from the old total.
      await waitFor(() => {
        expect(screen.queryByText("No events match the filters")).toBeNull();
      });

      expect(screen.queryByTestId("layout-empty")).toBeNull();

      await within(
        await screen.findByTestId("layout-database-table"),
      ).findAllByRole("button", {
        expanded: false,
      });

      expect(screen.queryByTestId("layout-empty")).toBeNull();
    });

    it("reads its groups over the days the loader clips a long range to, under the filter the load settled on", async () => {
      await renderCalendarRoute(
        levelsLink().replace("layout.end=2026-03-30", "layout.end=2029-01-01"),
      );
      await within(
        await screen.findByTestId("layout-database-table"),
      ).findByRole("button", {
        name: /2026/u,
      });

      const { end, start } = getRangeDays(
        new Date("2026-03-01T00:00:00.000Z"),
        "2029-01-01",
      );
      const first = readServedApi().requests.calendarEvents.find(
        (call) => !isCalendarEventsDatasetCall(call),
      );

      // The days read as a date rule, from the first day to the last.
      expect(first?.filtering).toStrictEqual([
        {
          field: "date",
          operator: "BETWEEN",
          values: [
            start.toISOString().slice(0, 10),
            new Date(end.getTime() - 1).toISOString().slice(0, 10),
          ],
        },
      ]);
    });

    it("reads the children of a group when it opens", async () => {
      await renderCalendarRoute(levelsLink());

      const table = await screen.findByTestId("layout-database-table");

      fireEvent.click(
        await within(table).findByRole("button", { name: /2026/u }),
      );

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            (call) => !isCalendarEventsDatasetCall(call),
          ),
        ).toHaveLength(2);
      });
      await within(table).findByRole("button", { name: /March/u });

      expect(
        readCalendarEventsOpenKeys(
          readServedApi().requests.calendarEvents.filter(
            (call) => !isCalendarEventsDatasetCall(call),
          )[1]?.filtering,
        ),
      ).toStrictEqual(["year_2026"]);
      expect(eventRows()).toHaveLength(0);
    });

    it("offers a Retry when a group's children could not be read, and Retry reads them", async () => {
      await renderCalendarRoute(levelsLink());

      const table = await screen.findByTestId("layout-database-table");
      const header = await within(table).findByRole("button", {
        name: /2026/u,
      });

      readServedApi().fail("blip");
      fireEvent.click(header);

      await screen.findByText(/Some of the table could not be loaded: .*blip/u);
      readServedApi().recover();
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await within(table).findByRole("button", { name: /March/u });
      await waitFor(() => {
        expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
      });
    });

    it("reads the next page of a group's events when Show more is pressed", async () => {
      serveCalendarApi({
        events: [
          ...FIXTURE_EVENTS,
          ...createBusyEvents("2026-03-10T12:00:00.000Z", 120),
        ],
      });
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${encodeURIComponent(JSON.stringify([{ field: "year" }]))}&open=${encodeURIComponent(JSON.stringify([year]))}`,
        { api: readServedApi() },
      );

      const more = await screen.findByTestId("table-more-row");

      expect(eventRows()).toHaveLength(100);

      fireEvent.click(within(more).getByRole("button"));

      await waitFor(() => {
        expect(eventRows()).toHaveLength(
          // The four fixture events that overlap March, and the busy ones.
          4 + 120,
        );
      }, BUILDER_WAIT);

      const pages = readServedApi().requests.calendarEvents.filter(
        (call) =>
          call.grouping === undefined &&
          readCalendarEventsOpenKeys(call.filtering).includes("year_2026"),
      );

      expect(pages.map((read) => read.pagination?.page)).toStrictEqual([1, 2]);
    });

    it("keeps every tag on an open group's events with colors on, so names tint", async () => {
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${encodeURIComponent(JSON.stringify([{ field: "year" }]))}&open=${encodeURIComponent(JSON.stringify([year]))}`,
      );
      await screen.findAllByTestId("event-database");

      const eventCall = readServedApi().requests.calendarEvents.find(
        (call) =>
          !isCalendarEventsDatasetCall(call) && call.grouping === undefined,
      );

      expect(eventCall?.selection).toStrictEqual(["name", "start", "end"]);
      expect(
        screen
          .getAllByTestId("table-name-pill")
          .some((cell) => cell.getAttribute("style") !== null),
      ).toBe(true);
    });

    it("shows the groups a link holds open, read with the first level", async () => {
      await renderCalendarRoute(levelsLink([year]));

      const table = await screen.findByTestId("layout-database-table");

      await within(table).findByRole("button", { name: /March/u });

      expect(
        within(table)
          .getByRole("button", { name: /^2026$/u })
          .getAttribute("aria-expanded"),
      ).toBe("true");
      expect(readServedApi().requests.calendarEvents).toHaveLength(3);
      expect(
        readServedApi()
          .requests.calendarEvents.filter(
            (call) => !isCalendarEventsDatasetCall(call),
          )
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([[], ["year_2026"]]);
    });
  });
});
