import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  isCalendarEventsGroupCall,
  readCalendarEventsDays,
  readCalendarEventsOpenKeys,
  readServedApi,
} from "../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  findToolbar,
  pickCalendarLayout,
  pickTimelineScale,
  readCalendarLayout,
} from "../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../testing/render-route";
import { getRouter } from "../../router";

import type { CalendarApiOptions } from "../../../testing/calendar/calendar-api/calendar-api";

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

/**
 * The timeline's tree of rows, as each row's title reads, in order.
 */
async function findTimelineRows(): Promise<string[]> {
  // The groups are read after the timeline is drawn, so the rows are waited for.
  return waitFor(() => {
    const rows = [
      ...screen
        .getByTestId("layout-timeline")
        .querySelectorAll(
          '[data-slot="gantt-tree-pane"] [data-slot="gantt-row-group"]',
        ),
    ].map((row) => row.textContent);

    expect(rows.length).toBeGreaterThan(0);

    return rows;
  }, BUILDER_WAIT);
}

/**
 * Right-clicks the bar of an event the link has opened the groups above.
 */
async function openBarMenu(name: RegExp): Promise<void> {
  fireEvent.contextMenu(await screen.findByRole("button", { name }));
}

/**
 * The labels of the choices beneath a submenu of the event menu.
 */
async function readMenuLabels(submenu: string): Promise<string[]> {
  fireEvent.click(await screen.findByRole("menuitem", { name: submenu }));

  const items = await screen.findAllByRole("menuitemcheckbox");

  return items.map((item) => item.textContent.replaceAll(/\s+/gu, " ").trim());
}

// Aspect's children, then the bodies, as a link holds them.
const NESTED_GROUPING = encodeURIComponent(
  JSON.stringify([{ field: "tag:aspect" }, { field: "tag:body" }]),
);

// Grouped by body alone, as the rows these tests count are.
const BODY_GROUPING = encodeURIComponent(
  JSON.stringify([{ field: "tag:body" }]),
);

// Grouped by Planetary's children, which every event below is tagged with, so one group holds every event once, as the markers these tests count are.
const ONE_GROUPING = encodeURIComponent(
  JSON.stringify([{ field: "tag:planetary" }]),
);

// The fixture's events, each tagged Direction, the one tag beneath Planetary.
const ONE_GROUP_EVENTS = FIXTURE_EVENTS.map((event) => ({
  ...event,
  tagIds: [...event.tagIds, "planetary_direction"],
}));

/**
 * The caret that opens the one group of a timeline grouped by it.
 */
async function findGroupToggle(): Promise<HTMLElement> {
  const timeline = await screen.findByTestId("layout-timeline");
  const [toggle] = await within(
    timeline.querySelector<HTMLElement>('[data-slot="gantt-tree-pane"]') ??
      timeline,
  ).findAllByRole("button", { name: "Direction" });

  if (toggle === undefined) {
    throw new Error("No toggle named Direction");
  }

  return toggle;
}

// The groups a link holds open: none starts open, so a test names the ones it draws.
function openGroups(...ids: string[]): string {
  return ids.map((id) => `&open=${encodeURIComponent(id)}`).join("");
}

/**
 * Renders the timeline over events that one group holds, with the options of the API a test serves.
 */
async function renderGroupedOnce(
  path: string,
  api: CalendarApiOptions = {},
): Promise<void> {
  await renderCalendarRoute(path, {
    api: { ...api, events: ONE_GROUP_EVENTS },
  });
}

/**
 * The events one group holds, with a run of busy ones from an instant.
 */
function withBusyEvents(
  start: string,
  count: number,
): { events: typeof ONE_GROUP_EVENTS } {
  return {
    events: [
      ...ONE_GROUP_EVENTS,
      ...createBusyEvents(start, count).map((event) => ({
        ...event,
        tagIds: ["planetary_direction"],
      })),
    ],
  };
}

// Tested through the `/` route, as the page uses it; each test needs up to 30 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

describe("calendar timeline", () => {
  it("switches to the timeline from the toolbar", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04");

    await pickCalendarLayout("Timeline");

    await expect(screen.findByTestId("layout-timeline")).resolves.toBeDefined();
    await expect(readCalendarLayout()).resolves.toBe("Timeline");
    expect(
      within(await findToolbar()).getByRole("button", { name: "March 2026" }),
    ).toBeDefined();
  });

  // Each leaf group holds its events in a row of its own with no title, so it can collapse; only the first path of groups starts open.
  it("draws a row per body, counting their events", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-04&group=${BODY_GROUPING}${openGroups("/0:body_planet_mars")}`,
    );

    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Mars1",
      "",
      "Mercury1",
      "Sun1",
      "Venus2",
    ]);
  });

  it("nests a row per body under each aspect, counting their events", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-04&group=${NESTED_GROUPING}${openGroups("/0:aspect_simple", "/0:aspect_simple/1:body_planet_mars")}`,
    );

    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Simple1",
      "Mars1",
      "",
      "Venus1",
      "Other3",
    ]);
  });

  it("collapses and expands a group", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-04&group=${NESTED_GROUPING}${openGroups("/0:aspect_simple", "/0:aspect_simple/1:body_planet_mars")}`,
    );

    // The tree pane draws a group's caret toggle and, in its label, a second one: the first is the tree's own.
    const timeline = await screen.findByTestId("layout-timeline");
    const [simple] = await within(
      timeline.querySelector<HTMLElement>('[data-slot="gantt-tree-pane"]') ??
        timeline,
    ).findAllByRole("button", { name: "Simple" });

    if (simple === undefined) {
      throw new Error("No toggle named Simple");
    }

    fireEvent.click(simple);

    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Simple1",
      "Other3",
    ]);
    expect(simple.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(simple);

    await expect(findTimelineRows()).resolves.toContain("Mars1");
  });

  it("collapses and expands every group of a pill's level from its menu", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-04&group=${NESTED_GROUPING}`,
    );

    fireEvent.click(
      await screen.findByRole("button", { name: "Aspect options" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Expand all" }),
    );

    await expect(findTimelineRows()).resolves.toContain("Other3");

    await waitFor(async () => {
      await expect(findTimelineRows()).resolves.toContain("Mars1");
    }, BUILDER_WAIT);

    fireEvent.click(screen.getByRole("button", { name: "Aspect options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Collapse all" }),
    );

    await waitFor(async () => {
      await expect(findTimelineRows()).resolves.toStrictEqual([
        "Simple1",
        "Other3",
      ]);
    }, BUILDER_WAIT);
  });

  it("leads each group's name with its own symbol", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-04&group=${NESTED_GROUPING}`,
    );

    const timeline = await screen.findByTestId("layout-timeline");
    const labels = await within(timeline).findAllByTestId(
      "event-group-timeline",
    );

    // A lane with no name draws blank, and has no symbol to lead it.
    const named = labels.filter((label) => label.textContent !== "");

    expect(named.length).toBeGreaterThan(0);
    expect(
      named.every((label) => label.querySelector('[data-testid="tag-lead"]')),
    ).toBe(true);
  });

  it.each([
    { first: "2026-03-03", last: "2026-03-05", scale: "day" },
    { first: "2026-02-28", last: "2026-03-08", scale: "week" },
    { first: "2026-02-28", last: "2026-04-01", scale: "month" },
    { first: "2025-12-31", last: "2027-01-01", scale: "year" },
  ])("reads only the days the $scale scale shows", async (expected) => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.scale=${expected.scale}&layout.date=2026-03-04`,
    );
    const api = readServedApi();

    await waitFor(() => {
      expect(
        api.requests.calendarEvents
          .filter(isCalendarEventsGroupCall)
          .map(({ filtering }) => readCalendarEventsDays(filtering)),
      ).toStrictEqual([[expected.first, expected.last]]);
    });
  });

  describe("timeline reads its groups one level at a time", () => {
    it("draws a closed group as its title and count with no bars, reading no flat page and no whole tree", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
      );

      await expect(findTimelineRows()).resolves.toStrictEqual(["Direction4"]);

      const { calendarEvents, eventPages, groupPages } =
        readServedApi().requests;
      const layoutCalls = calendarEvents.filter(
        (call) => !isCalendarEventsDatasetCall(call),
      );

      expect(
        screen.queryAllByRole("button", { name: /^Mercury/u }),
      ).toHaveLength(0);
      expect(eventPages).toHaveLength(0);
      expect(groupPages).toHaveLength(0);
      expect(layoutCalls).toHaveLength(1);
      expect(layoutCalls[0]?.grouping).toStrictEqual([["planetary"]]);
    });

    it("draws a leaf's events once it is opened, from its own page", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
      );

      const timeline = await screen.findByTestId("layout-timeline");
      const [toggle] = await within(
        timeline.querySelector<HTMLElement>('[data-slot="gantt-tree-pane"]') ??
          timeline,
      ).findAllByRole("button", { name: "Direction" });

      if (toggle === undefined) {
        throw new Error("No toggle named Direction");
      }

      fireEvent.click(toggle);

      await screen.findByRole("button", { name: /^Mercury Retrograde/u });

      expect(
        readServedApi()
          .requests.calendarEvents.filter(
            (call) =>
              !isCalendarEventsDatasetCall(call) && call.grouping === undefined,
          )
          .map((call) => readCalendarEventsOpenKeys(call.filtering)),
      ).toStrictEqual([["planetary_direction"]]);
    });

    it("reads every level beneath the top in batched requests on a pill's Expand all", async () => {
      await renderCalendarRoute(
        `/?layout=timeline&layout.date=2026-03-04&group=${NESTED_GROUPING}`,
      );

      await findTimelineRows();
      fireEvent.click(
        await screen.findByRole("button", { name: "Aspect options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      await waitFor(async () => {
        await expect(findTimelineRows()).resolves.toContain("Mars1");
      }, BUILDER_WAIT);

      expect(readServedApi().requests.groupPages).toHaveLength(0);
      expect(
        readServedApi().requests.calendarEvents.some(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes(
              "aspect_simple",
            ),
        ),
      ).toBe(true);
    });

    it("draws no bar of a leaf once it is closed again, though its events were read", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
      );

      const toggle = await findGroupToggle();

      fireEvent.click(toggle);
      await screen.findByRole("button", { name: /^Mercury Retrograde/u });
      fireEvent.click(toggle);

      await waitFor(() => {
        expect(
          screen.queryAllByRole("button", { name: /^Mercury Retrograde/u }),
        ).toHaveLength(0);
      });
    });

    it("says so, over the rows that are there, when a page it reads fails", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
      );

      const toggle = await findGroupToggle();

      readServedApi().fail("page lost");
      fireEvent.click(toggle);

      await expect(
        screen.findByText(
          /Some of the timeline could not be loaded: .*page lost/u,
        ),
      ).resolves.toBeDefined();
      expect(screen.getByTestId("layout-timeline")).toBeDefined();
      await expect(findTimelineRows()).resolves.toStrictEqual([
        "Direction4",
        "",
      ]);
    });

    it("offers a Retry when a page it reads fails, and Retry reads it and draws the bars", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
      );

      const toggle = await findGroupToggle();

      readServedApi().fail("page lost");
      fireEvent.click(toggle);
      await screen.findByText(/Some of the timeline could not be loaded/u);
      readServedApi().recover();
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await screen.findByRole("button", { name: /^Mercury Retrograde/u });
      await waitFor(() => {
        expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
      });
    });

    it("keeps the Gantt drawn while a new scale reads its top level", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}`,
        { delay: 400 },
      );

      await findTimelineRows();

      const before = readServedApi().requests.calendarEvents.length;
      let skeletons = 0;
      const watch = new MutationObserver(() => {
        if (
          document.querySelector(
            '[data-testid="layout-timeline"][aria-busy="true"]',
          ) !== null
        ) {
          skeletons += 1;
        }
      });

      watch.observe(document.body, {
        attributes: true,
        childList: true,
        subtree: true,
      });
      await pickTimelineScale("Week");
      await waitFor(() => {
        expect(readServedApi().requests.calendarEvents.length).toBeGreaterThan(
          before,
        );
      });
      await findTimelineRows();
      watch.disconnect();

      // No skeleton took the rows' place while the new top level was pending.
      expect(skeletons).toBe(0);
    });

    it("names why a grouped timeline is empty once its top level answers with none", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-05-01&group=${ONE_GROUPING}`,
      );

      await expect(screen.findByText(/^No events/u)).resolves.toBeDefined();
      expect(screen.getByTestId("layout-empty")).toBeDefined();
    });

    it("reads an ungrouped timeline's events as a flat page, as before", async () => {
      const emptyFilter = encodeURIComponent(
        JSON.stringify({
          combinator: "and",
          id: "root",
          rules: [],
          type: "group",
        }),
      );

      await renderCalendarRoute(
        `/?layout=timeline&layout.date=2026-03-04&filter=${emptyFilter}`,
        {
          api: { tags: [] },
        },
      );

      await screen.findByRole("button", { name: /^Mercury Retrograde/u });

      expect(readServedApi().requests.groupPages).toHaveLength(0);
      expect(readServedApi().requests.eventPages).toHaveLength(0);
      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        ),
      ).toHaveLength(1);
    });
  });

  it("opens an old link's retired quarter scale on the month", async () => {
    await renderCalendarRoute(
      "/?layout=timeline&layout.scale=quarter&layout.date=2026-03-04",
    );
    const api = readServedApi();

    await waitFor(() => {
      expect(
        api.requests.calendarEvents
          .filter((call) => !isCalendarEventsDatasetCall(call))
          .map(({ filtering }) => readCalendarEventsDays(filtering)),
      ).toStrictEqual([["2026-02-28", "2026-04-01"]]);
    });
  });

  it.each([
    { scale: "Week", title: "March 1 - 7, 2026" },
    { scale: "Month", title: "March 2026" },
    { scale: "Year", title: "2026" },
  ])("zooms out from a day to the $scale", async ({ scale, title }) => {
    await renderCalendarRoute(
      "/?layout=timeline&layout.scale=day&layout.date=2026-03-04",
    );

    await pickTimelineScale(scale);

    // The toolbar is drawn again for the new scale, so the page is searched.
    await expect(
      screen.findByRole("button", { name: title }),
    ).resolves.toBeDefined();
  });

  it("rolls a whole year's events into its rows", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.scale=year&layout.date=2026-03-04&group=${BODY_GROUPING}${openGroups("/0:body_planet_mars")}`,
    );

    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Mars2",
      "",
      "Mercury1",
      "Saturn1",
      "Sun2",
      "Venus2",
    ]);
  });

  it("draws an instant as a circle and a span as a bar", async () => {
    await renderGroupedOnce(
      `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
    );

    const instants = await screen.findAllByRole("button", {
      name: /^Mars Conjunct Venus/u,
    });
    const span = screen.getByRole("button", { name: /^Mercury Retrograde/u });

    expect(instants).toHaveLength(1);
    expect(
      instants[0]?.querySelector('[data-slot="timeline-instant"]'),
    ).not.toBeNull();
    expect(span.querySelector('[data-slot="timeline-instant"]')).toBeNull();
    expect(span.textContent).toBe("Mercury Retrograde");
  });

  it("clusters crowded markers into a count", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-10&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
      {
        api: withBusyEvents("2026-03-10T14:00:00.000Z", 500),
      },
    );

    const timeline = await screen.findByTestId("layout-timeline");

    await waitFor(() => {
      expect(
        timeline.querySelector('[data-slot="timeline-cluster"]')?.textContent,
      ).toBe("500");
    }, BUILDER_WAIT);

    expect(
      timeline.querySelectorAll('[data-slot="gantt-bar"]').length,
    ).toBeLessThan(10);
  });

  it("lists the events behind a count when it is clicked", async () => {
    await renderCalendarRoute(
      `/?layout=timeline&layout.date=2026-03-10&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
      {
        api: withBusyEvents("2026-03-10T14:00:00.000Z", 500),
      },
    );

    const timeline = await screen.findByTestId("layout-timeline");

    // The leaf's events are read a page at a time, so the cluster is waited for until it counts them all.
    await waitFor(() => {
      expect(
        timeline.querySelector('[data-slot="timeline-cluster"]')?.textContent,
      ).toContain("500");
    }, BUILDER_WAIT);
    fireEvent.click(
      timeline.querySelector('[data-slot="timeline-cluster"]') ?? timeline,
    );

    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("500 events")).toBeDefined();

    fireEvent.keyDown(dialog, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("opens one event by its name when its marker is clicked", async () => {
    await renderGroupedOnce(
      `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /^Mercury Retrograde/u }),
    );

    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getAllByText(/Mercury Retrograde/u)).toHaveLength(2);
  });

  it("draws every event in one row when one group holds them", async () => {
    await renderGroupedOnce(
      `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
    );

    // The events that overlap in time are drawn in a second lane beneath,
    // a row with no title.
    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Direction4",
      "",
      "",
    ]);
  });

  it("nests a tag grouped below its root's children under each tag between", async () => {
    const grouping = encodeURIComponent(
      JSON.stringify([
        { field: "tag:aspect" },
        { field: "tag:aspect", parent: "aspect_simple" },
        { field: "tag:aspect", parent: "aspect_simple_major" },
      ]),
    );

    await renderCalendarRoute(
      `/?layout=timeline&layout.scale=year&layout.date=2026-03-04&group=${grouping}${openGroups("/0:aspect_simple", "/0:aspect_simple/1:aspect_simple_major", "/0:aspect_simple/1:aspect_simple_major/2:aspect_harmonic_harmonic-1_conjunct")}`,
    );

    await expect(findTimelineRows()).resolves.toStrictEqual([
      "Simple2",
      "Major2",
      "Conjunct1",
      "",
      "Square1",
      "Other4",
    ]);
  });

  describe("the date groups the timeline offers", () => {
    it("lists only the weekday and hour of Start and End in the event menu, and no During", async () => {
      await renderGroupedOnce(
        `/?layout=timeline&layout.date=2026-03-04&group=${ONE_GROUPING}${openGroups("/0:planetary_direction")}`,
      );
      await openBarMenu(/^Mercury Retrograde/u);

      const labels = await readMenuLabels("Group by");

      for (const timing of ["Start", "End"]) {
        for (const period of ["Weekday", "Hour"]) {
          expect(
            labels.some((label) => label.startsWith(`${timing} · ${period}`)),
          ).toBe(true);
        }
      }

      expect(labels).toHaveLength(4);
    });

    it("lists only Start and End, each with its Weekday and Hour, in the Group menu", async () => {
      await renderGroupedOnce(`/?layout=timeline&layout.date=2026-03-04`);

      const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

      fireEvent.click(
        await within(strip).findByRole("button", { name: /^Group/u }),
      );
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Date/u }));

      const edgeRows = await screen.findAllByRole("treeitem");
      const edges = edgeRows.map((row) => row.textContent);

      expect(edges.some((name) => name.startsWith("During"))).toBe(false);
      expect(edges.some((name) => name.startsWith("Start"))).toBe(true);

      fireEvent.click(await screen.findByRole("treeitem", { name: /^Start/u }));

      const periodRows = await screen.findAllByRole("treeitem");
      const periods = periodRows.map((row) => row.textContent);

      expect(periods.some((name) => name.startsWith("Weekday"))).toBe(true);
      expect(periods.some((name) => name.startsWith("Hour"))).toBe(true);
      expect(periods.some((name) => name.startsWith("Year"))).toBe(false);

      fireEvent.click(await screen.findByRole("treeitem", { name: /^End/u }));

      const endRows = await screen.findAllByRole("treeitem");
      const endPeriods = endRows.map((row) => row.textContent);

      expect(endPeriods.some((name) => name.startsWith("Weekday"))).toBe(true);
      expect(endPeriods.some((name) => name.startsWith("Hour"))).toBe(true);
      expect(endPeriods.some((name) => name.startsWith("Year"))).toBe(false);
    });

    it("keeps to three levels when a timing is picked past the third", async () => {
      const group = encodeURIComponent(
        JSON.stringify([
          { field: "weekday" },
          { field: "hour" },
          { field: "tag:planetary" },
        ]),
      );

      await renderCalendarRoute(
        `/?layout=timeline&layout.date=2026-03-10&group=${group}`,
        { api: withBusyEvents("2026-03-10T14:00:00.000Z", 1) },
      );

      // Three levels deep, each opened in turn: a weekday, an hour, then Direction.
      for (const level of [/^Tuesday/u, /^10 AM/u, /^Direction/u]) {
        const buttons = await screen.findAllByRole("button", { name: level });

        fireEvent.click(buttons[0] ?? document.body);
      }

      await openBarMenu(/^Busy Event 1/u);

      const router: ReturnType<typeof getRouter> | undefined = vi
        .mocked(getRouter)
        .mock.results.at(-1)?.value;
      const startLength = router?.history.length ?? 0;

      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Group by" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", { name: /^End · Hour/u }),
      );

      // The link starts with three levels, so wait for the pick to be handled: its menu closing and the history gaining an entry.
      await waitFor(() => {
        expect(screen.queryByRole("menuitem", { name: "Group by" })).toBeNull();
        expect(router?.history.length).toBeGreaterThan(startLength);
      });

      expect(router?.state.location.search.group).toStrictEqual([
        { field: "weekday" },
        { field: "hour" },
        { field: "tag:planetary", tags: ["planetary_direction"] },
      ]);
    });
  });
});
