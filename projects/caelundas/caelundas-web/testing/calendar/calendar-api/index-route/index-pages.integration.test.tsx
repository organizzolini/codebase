import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadCalendar } from "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities";
import { resetFollowing } from "../../../../src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { getRouter } from "../../../../src/router";
import { fieldRule, filterGroup } from "../../../event-filters";
import { createLevelsLink } from "../../../metrics/calendar-links";
import { readOpenLink, renderCalendarRoute } from "../../../render-route";
import { createBusyEvents, FIXTURE_EVENTS } from "../../calendar-fixture";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findDayCell,
  findDisplayRow,
  findToolbar,
  pickCalendarLayout,
} from "../../calendar-page";
import {
  forgetCachedReads,
  isCalendarEventsCountCall,
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsOpenKeys,
  readServedApi,
  serveCalendarApi,
} from "../calendar-api";

import {
  ALL_EVENTS,
  createGate,
  getRenderedRouter,
  settle,
} from "./calendar-route-helpers";

import type * as CalendarLoader from "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities";

// The loader's reads are counted through the spy, which still reads.
vi.mock(
  import("../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../../../../src/router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Each click of the View menu re-renders the whole route, which a slow
// continuous integration runner needs well past the default time for: a
// loaded runner passed 15 seconds on the menus' test, so the limit is three
// times that.
vi.setConfig({ testTimeout: 45_000 });

// The year the levels link opens, when it opens one: its first level's id.
const YEAR = "/0:year_2026";

/**
 * The open-group filter key chains the grouped `calendarEvents` calls named (excluding preview calls).
 */
function readGroupOpenKeys(): string[][] {
  return readServedApi()
    .requests.calendarEvents.filter((call) => {
      const first = Array.isArray(call.grouping) ? call.grouping[0] : undefined;

      if (!Array.isArray(first) || first.length === 0) {
        return false;
      }

      // A level's counts are read beside it, by the same open groups.
      if (isCalendarEventsCountCall(call)) {
        return false;
      }

      const openKeys = readCalendarEventsOpenKeys(call.filtering);

      return !(
        call.grouping?.length === 1 &&
        first.length === 1 &&
        first[0] !== undefined &&
        openKeys.includes(first[0])
      );
    })
    .map((call) => readCalendarEventsOpenKeys(call.filtering))
    .toSorted((left, right) => left.length - right.length);
}

describe("index", () => {
  beforeEach(() => {
    resetFollowing();
  });

  describe("sky link parameters", () => {
    it("keeps them through the calendar's own navigation", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01&skyfield.lat=51.5");
      const router = getRenderedRouter();
      const toolbar = await findToolbar();

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

      await screen.findByRole("grid", { name: "April 2026" });

      expect(router.state.location.search).toMatchObject({
        "layout.date": "2026-04-01",
        "skyfield.lat": 51.5,
      });
    });

    it("does not run the loader again for a change to them alone", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01");
      const api = readServedApi();
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });

      // The loader caches its reads, so they are forgotten for the requests
      // to show whether the loader ran again.
      forgetCachedReads();
      const loads = api.requests.calendarEvents.length;

      await router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });

      expect(api.requests.calendarEvents).toHaveLength(loads);
      expect(router.state.location.search).toMatchObject({
        "skyfield.lat": 51.5,
      });
    });

    it("still runs the loader for a change to the calendar", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01&skyfield.lat=51.5");
      const api = readServedApi();
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });
      await waitFor(() => {
        expect(api.requests.calendarEventsBatches).toBeGreaterThan(0);
      });

      forgetCachedReads();
      const loads = api.requests.calendarEventsBatches;

      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });

      await waitFor(() => {
        expect(api.requests.calendarEventsBatches).toBeGreaterThan(loads);
      });
    });
  });

  describe("loading every page", () => {
    it("reads a week's pages in order and draws the events of all of them", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-12${ALL_EVENTS}`,
        {
          api: {
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsEventPageCall,
          ),
        ).toHaveLength(3);
      }, BUILDER_WAIT);

      // The week draws what the pages brought in, the busy events with no tag as a group of their own, not only asks for them.
      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Other")),
        ).toBe(true);
      }, BUILDER_WAIT);

      const pages = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsEventPageCall,
      );

      expect(pages.map((request) => request.pagination?.page)).toStrictEqual([
        1, 2, 3,
      ]);
    });

    it("draws the week with the events of every page, and reads no page once it has settled", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-12${ALL_EVENTS}`,
        {
          api: {
            delay: 100,
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );

      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Other")),
        ).toBe(true);
      }, BUILDER_WAIT);

      const loads = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsEventPageCall,
      ).length;

      expect(loads).toBe(3);

      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        ),
      ).toHaveLength(loads);
    });
  });

  describe("groups the loader read", () => {
    const columns = encodeURIComponent(JSON.stringify(["name", "duration"]));

    // The month and the timeline group by tags, as the calendar does, so their link names two levels of tags.
    const tags = encodeURIComponent(
      JSON.stringify([{ field: "tag:aspect" }, { field: "tag:body" }]),
    );
    const SIMPLE = "/0:aspect_simple";
    const openSimple = `&open=${encodeURIComponent(JSON.stringify([SIMPLE]))}`;

    it.each([
      [
        "month",
        `/?layout=month&layout.date=2026-03-04&group=${tags}${openSimple}`,
        SIMPLE,
        /^Mars/u,
      ],
      [
        "timeline",
        `/?layout=timeline&layout.date=2026-03-04&group=${tags}${openSimple}`,
        SIMPLE,
        /^Mars/u,
      ],
      [
        "table",
        createLevelsLink("table", {
          extra: `&select.columns=${columns}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
      [
        "charts",
        createLevelsLink("charts", {
          extra: `&select.metrics=${encodeURIComponent('["events"]')}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
      [
        "totals",
        createLevelsLink("totals", {
          extra: `&select.metrics=${encodeURIComponent('["events"]')}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
    ] as const)(
      "draws the open groups of a %s link, and their children, from the loader's tree, and sends no request after the load",
      async (_layout, link, opened, child) => {
        await renderCalendarRoute(link);
        await waitFor(() => {
          expect([
            ...screen.queryAllByRole("button", { name: child }),
            ...screen.queryAllByText(child),
          ]).not.toHaveLength(0);
        }, BUILDER_WAIT);
        await settle();

        // One batched request for the top level and the open group, the loader's: the layout's own would add more.
        const openKey = opened.split(":").at(-1) ?? "";

        expect(readGroupOpenKeys()).toStrictEqual([[], [openKey]]);
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
        expect(readOpenLink()).toStrictEqual([opened]);
      },
      BUILDER_TEST.timeout,
    );

    it.each(["charts", "totals"] as const)(
      "sends the %s no group request but the loader's own for the Compare toggle and for another metric, one load each",
      async (layout) => {
        await renderCalendarRoute(
          createLevelsLink(layout, {
            // A date grouping rules the comparison out, so the levels are tags.
            group: [{ field: "tag:aspect" }, { field: "tag:body" }],
            metrics: ["events", "unique-names"],
            open: [SIMPLE],
          }),
        );
        await settle();

        expect(readGroupOpenKeys()).toStrictEqual([[], ["aspect_simple"]]);

        fireEvent.click(await findDisplayRow("Compare to previous period"));
        await waitFor(() => {
          expect(
            readServedApi().requests.calendarEvents.filter(
              isCalendarEventsTotalsCall,
            ),
          ).toHaveLength(2);
        }, BUILDER_WAIT);
        await settle();

        // Current-period calls are cached from the first load, so Compare only sends the two shifted previous-period calls.
        expect(readGroupOpenKeys()).toStrictEqual([
          [],
          [],
          ["aspect_simple"],
          ["aspect_simple"],
        ]);

        fireEvent.click(
          screen.getByRole("button", { name: "Unique names options" }),
        );
        fireEvent.click(
          await screen.findByRole("menuitem", { name: "Remove" }),
        );
        await waitFor(() => {
          expect(
            readServedApi().requests.calendarEvents.filter(
              isCalendarEventsTotalsCall,
            ),
          ).toHaveLength(4);
        }, BUILDER_WAIT);
        await settle();

        expect(readGroupOpenKeys()).toStrictEqual([
          [],
          [],
          [],
          [],
          ["aspect_simple"],
          ["aspect_simple"],
          ["aspect_simple"],
          ["aspect_simple"],
        ]);
      },
      BUILDER_TEST.timeout,
    );

    it("sends one group request for a group expanded, writes it to the link, and reads nothing else again", async () => {
      await renderCalendarRoute(createLevelsLink("table"));
      await settle();

      const { tags } = readServedApi().requests;
      const reads = readServedApi().requests.calendarEventsBatches;
      const loads = vi.mocked(loadCalendar).mock.calls.length;

      expect(readGroupOpenKeys()).toStrictEqual([[]]);

      fireEvent.click(
        await within(screen.getByTestId("layout-database-table")).findByRole(
          "button",
          {
            name: /2026/u,
          },
        ),
      );
      await within(screen.getByTestId("layout-database-table")).findByRole(
        "button",
        {
          name: /March/u,
        },
      );
      await settle();

      expect(readGroupOpenKeys()).toStrictEqual([[], ["year_2026"]]);
      expect(readServedApi().requests.calendarEventsBatches).toBe(reads + 1);
      expect(readServedApi().requests.tags).toStrictEqual(tags);
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads);
      expect(readOpenLink()).toStrictEqual([YEAR]);
    });

    it("ends with a group open and its children drawn when it was opened while a month's reload ran", async () => {
      const body = encodeURIComponent(JSON.stringify([{ field: "tag:body" }]));

      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-04&group=${body}`,
        {
          api: { groupPagesDelay: 300 },
        },
      );

      const early = await findDayCell("2026-03-16");

      await settle();

      const first = vi.mocked(loadCalendar).mock.calls.length;
      const reloaded = getRenderedRouter().navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-05" }),
        to: "/",
      });

      // The pill is pressed while the reload's groups are still on their way.
      fireEvent.click(
        within(early).getByRole("button", { name: "Mercury, 1 events" }),
      );
      await reloaded;
      await settle();

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);

      // The group's events are read once after that load, by the page, not again by the layout.
      expect(
        readServedApi().requests.calendarEvents.filter(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes(
              "body_planet_mercury",
            ),
        ),
      ).toHaveLength(1);

      await waitFor(() => {
        expect(
          within(early).getAllByTestId("calendar-event-pill"),
        ).toHaveLength(1);
      }, BUILDER_WAIT);

      expect(readOpenLink()).toStrictEqual([
        "2026-03-16/0:body_planet_mercury",
      ]);
    });

    it("shows the table's skeleton, not the month's groups, from the pick of Table until its load lands", async () => {
      await renderCalendarRoute(createLevelsLink("month"), {
        api: { groupPagesDelay: 300 },
      });
      await settle();

      await pickCalendarLayout("Table");

      const table = await screen.findByTestId("layout-database-table");

      expect(table.getAttribute("aria-busy")).toBe("true");
      expect(within(table).queryByRole("button", { name: /2026/u })).toBeNull();

      await within(table).findByRole("button", { name: /2026/u }, BUILDER_WAIT);

      expect(table.getAttribute("aria-busy")).toBeNull();
    });

    it("renders the second page's groups when the Page strip moves to it", async () => {
      const days = encodeURIComponent(JSON.stringify([{ field: "day" }]));

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${days}&limit=1`,
      );

      const table = await screen.findByTestId("layout-database-table");
      const [firstGroup] = await within(table).findAllByRole("button", {
        expanded: false,
      });
      const firstName = firstGroup?.textContent;

      fireEvent.click(await screen.findByRole("button", { name: "Next page" }));
      await waitFor(() => {
        const [shown] = within(table).queryAllByRole("button", {
          expanded: false,
        });

        expect(shown?.textContent).toBeDefined();
        expect(shown?.textContent).not.toBe(firstName);
      }, BUILDER_WAIT);
      await settle();

      expect(
        readServedApi()
          .requests.calendarEvents.filter(
            (call) => !isCalendarEventsDatasetCall(call),
          )
          .map((read) => read.pagination?.page),
      ).toStrictEqual([1, 2]);
    });
  });

  describe("views as plain links of tag keys", () => {
    it("renders the same page when picking Signs as when pasting its URL", async () => {
      const allEvents = encodeURIComponent(
        JSON.stringify({
          combinator: "and",
          id: "root",
          rules: [],
          type: "group",
        }),
      );

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&filter=${allEvents}`,
      );
      await settle();

      const toolbar = await findToolbar();

      expect(
        within(toolbar).getByRole("group", { name: "View" }).textContent,
      ).toBe("ViewAll Events");

      fireEvent.click(within(toolbar).getByRole("button", { name: "View" }));

      const signsLink = await screen.findByRole("link", { name: /^Signs/u });
      const href = signsLink.getAttribute("href") ?? "";

      expect(href).toContain("sign_transit_full");
      expect(href).toContain("sign_zodiac_aries");

      fireEvent.click(signsLink);

      await waitFor(() => {
        expect(
          within(screen.getByTestId("calendar-toolbar")).getByRole("group", {
            name: "View",
          }).textContent,
        ).toBe("ViewSigns");
      }, BUILDER_WAIT);
      await settle();

      const pickedHref = getRenderedRouter().state.location.href;
      const pickedToolbar = screen.getByTestId("calendar-toolbar").textContent;
      const pickedTable = screen.getByTestId(
        "layout-database-table",
      ).textContent;

      expect(pickedTable).toContain("Aries");

      const { cleanup } = await import("@testing-library/react");

      cleanup();
      forgetCachedReads();

      await renderCalendarRoute(href);
      await settle();

      expect(getRenderedRouter().state.location.href).toBe(pickedHref);
      expect(screen.getByTestId("calendar-toolbar").textContent).toBe(
        pickedToolbar,
      );
      expect(screen.getByTestId("layout-database-table").textContent).toBe(
        pickedTable,
      );
    });

    it("opens a link with none of filter, group and sort on Signs at once, without waiting for facets", async () => {
      vi.mocked(loadCalendar).mockClear();
      forgetCachedReads();

      await renderCalendarRoute(
        "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
      );
      await settle();

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
      expect(
        within(await findToolbar()).getByRole("group", { name: "View" })
          .textContent,
      ).toBe("ViewSigns");
      expect(screen.getByTestId("layout-database-table").textContent).toContain(
        "Aries",
      );
    });

    it("loads a link written with tag keys against the mocked API serving keys", async () => {
      const filter = encodeURIComponent(
        JSON.stringify(
          filterGroup(
            "and",
            fieldRule("tag:aspect", "is_any_of", [
              "aspect_harmonic_harmonic-1_conjunct",
            ]),
          ),
        ),
      );
      const group = encodeURIComponent(
        JSON.stringify([
          {
            field: "tag:body",
            tags: ["body_planet_mars", "body_planet_venus"],
          },
        ]),
      );
      const open = encodeURIComponent(JSON.stringify(["/0:body_planet_mars"]));
      const sort = encodeURIComponent(
        JSON.stringify([{ direction: "asc", key: "tag", tag: "tag:body" }]),
      );

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&filter=${filter}&group=${group}&open=${open}&sort=${sort}`,
      );
      await settle();

      const table = screen.getByTestId("layout-database-table");

      expect(table.textContent).toContain("Mars");
      expect(table.textContent).toContain("Mars Conjunct Venus");
      expect(table.textContent).not.toContain("Sun Ingress Aries");
      expect(
        readServedApi().requests.calendarEvents.some(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes(
              "body_planet_mars",
            ),
        ),
      ).toBe(true);
    });

    it("does not abort an in-flight bare opening Signs load or reload when a skyfield update arrives", async () => {
      expect.hasAssertions();

      const original = await vi.importActual<typeof CalendarLoader>(
        "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();
      const signals: AbortSignal[] = [];

      serveCalendarApi();
      forgetCachedReads();

      const router = getRouter();

      router.update({
        ...router.options,
        history: createMemoryHistory({
          initialEntries: [
            "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
          ],
        }),
        scrollRestoration: false,
      });

      // Preloading caches a ready match without recording a loaded key, so shouldReload runs during the opening load.
      await router.preloadRoute({
        search: {
          layout: "table",
          "layout.date": "2026-03-01",
          "layout.end": "2026-03-30",
        },
        to: "/",
      });

      vi.mocked(loadCalendar).mockClear();
      vi.mocked(loadCalendar).mockImplementationOnce(async (search, signal) => {
        if (signal !== undefined) {
          signals.push(signal);
        }

        await gate.wait;

        return original.loadCalendar(search, signal);
      });

      const loading = router.load();

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
      });

      void router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "skyfield.lat": 51.5,
        });
      });

      gate.open();
      await loading;
      render(<RouterProvider router={router} />);
      await waitFor(() => {
        expect(router.state.location.search.filter).toBeDefined();
      }, BUILDER_WAIT);
      await settle();

      expect({
        aborted: signals[0]?.aborted,
        calls: vi.mocked(loadCalendar).mock.calls.length,
      }).toStrictEqual({
        aborted: false,
        calls: 1,
      });
      expect(router.state.location.search).toMatchObject({
        "skyfield.lat": 51.5,
      });
      expect(
        within(await findToolbar()).getByRole("group", { name: "View" })
          .textContent,
      ).toBe("ViewSigns");
      expect(screen.getByTestId("layout-database-table").textContent).toContain(
        "Aries",
      );
    });
  });
});
