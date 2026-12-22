import { describe, expect, it } from "vitest";

import {
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  isCalendarEventsGroupCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsDays,
  readCalendarEventsMetrics,
  readCalendarEventsOpenKeys,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../testing/calendar/calendar-fixture";
import { setViewportWidth } from "../../../../../testing/viewport";
import {
  CONSTANTS_CACHE,
  FACETS_CACHE,
} from "../../../calendar-frame/events-api.constants";
import {
  createTagTree,
  readGroupKeys,
} from "../../../layouts/event-group-keys.utilities";
import { EMPTY_EVENT_FILTER } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { createEventGroupFields } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { loadCalendar } from "./calendar-loader.utilities";
import { findMissing } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "./hooks/use-calendar-days/calendar-days.utilities";

import type { FixtureEvent } from "../../../../../testing/calendar/calendar-fixture";

const RETROGRADE_FILTER = {
  combinator: "and" as const,
  id: "retrograde-filter",
  rules: [
    {
      id: "retrograde-rule",
      operator: "is_any_of",
      path: ["tag:planetary"],
      type: "rule" as const,
      value: ["planetary_direction_retrograde"],
    },
  ],
  type: "group" as const,
};
// A week, whose events are read flat; a grouped month reads none.
const MARCH = { layout: "week", "layout.date": "2026-03-15" } as const;

// Events that run through whole weeks of March, so the month's bars read them page after page.
const WEEK_LONG_EVENTS: FixtureEvent[] = createBusyEvents(
  "2026-03-01T12:00:00.000Z",
  1100,
).map((event) => ({ ...event, end: "2026-03-30T12:00:00.000Z" }));
const MARCH_MONTH = { layout: "month", "layout.date": "2026-03-15" } as const;

/**
 * Returns every `calendarEvents` call from `api.requests.calendarEvents` other
 * than the unfiltered `describeDataset()` span probe.
 */
function layoutCalendarCalls(
  api: ReturnType<typeof serveCalendarApi>,
): ReturnType<typeof serveCalendarApi>["requests"]["calendarEvents"] {
  return api.requests.calendarEvents.filter(
    (call) => !isCalendarEventsDatasetCall(call),
  );
}

describe(loadCalendar, () => {
  it("reads unfiltered events when the link names no filter", async () => {
    serveCalendarApi();

    const data = await loadCalendar(MARCH);

    expect(data.filter).toBeUndefined();
    expect(data.events.length).toBeGreaterThan(1);
  });

  it("scopes skyfield facet counts to the visible date range instead of querying all events", async () => {
    FACETS_CACHE.clear();
    const api = serveCalendarApi();

    await loadCalendar({ layout: "skyfield", "layout.date": "2026-03-15" });

    expect(api.requests.tags).toHaveLength(1);
    expect(api.requests.tags[0]?.filtering).toStrictEqual([
      {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-03-01", "2026-03-31"],
      },
    ]);
  });

  it("shows every event when the link holds an empty filter", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar({ ...MARCH, filter: EMPTY_EVENT_FILTER });
    const call = api.requests.calendarEvents.find(
      isCalendarEventsEventPageCall,
    );

    expect(data.events.length).toBeGreaterThan(1);
    expect(call?.filtering).toHaveLength(1);
    expect(readCalendarEventsDays(call?.filtering)).toHaveLength(2);
  });

  it("reads the events with the filter the link holds, as the API's input", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar({
      ...MARCH,
      filter: {
        combinator: "and",
        id: "group",
        rules: [
          {
            id: "rule",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_planet_venus"],
          },
        ],
        type: "group",
      },
      "layout.date": "2026-03-04",
    });
    const call = api.requests.calendarEvents.find(
      isCalendarEventsEventPageCall,
    );

    expect(call?.filtering).toStrictEqual([
      {
        field: "date",
        operator: "BETWEEN",
        values: readCalendarEventsDays(call?.filtering),
      },
      {
        field: "body",
        operator: "IS_ANY_OF",
        values: ["body_planet_venus"],
      },
    ]);
    expect(data.events.map((event) => event.id)).toStrictEqual([
      "event-mars-conjunct-venus",
    ]);
  });

  it("reads the events' instants as dates and the dataset's span", async () => {
    const api = serveCalendarApi();

    const data = await loadCalendar({ ...MARCH, filter: EMPTY_EVENT_FILTER });

    expect(
      api.requests.calendarEvents.some((call) =>
        isCalendarEventsDatasetCall(call),
      ),
    ).toBe(true);
    expect(data.events[0]?.start).toBeInstanceOf(Date);
    expect(data.dataset).toStrictEqual({
      count: 6,
      end: new Date("2026-06-21T08:24:00.000Z"),
      start: new Date("2026-02-26T06:48:00.000Z"),
      timezone: "America/New_York",
    });
  });

  it("reports no dataset for an API that holds no events", async () => {
    serveCalendarApi({ events: [] });

    const data = await loadCalendar({ ...MARCH, filter: EMPTY_EVENT_FILTER });

    expect(data.dataset).toBeNull();
    expect(data.emptiness).toStrictEqual({ kind: "database" });
  });

  it("counts each tag's events only in the days the view shows", async () => {
    const api = serveCalendarApi();
    const countOf = (data: Awaited<ReturnType<typeof loadCalendar>>): number =>
      data.facets
        .flatMap((facet) => facet.values)
        .find((value) => value.id === "aspect_harmonic_harmonic-1_conjunct")
        ?.count ?? -1;
    // Mars conjunct Venus is on 4 March, so a day on either side of it holds
    // it and a week in April does not.
    const march = await loadCalendar({
      layout: "day",
      "layout.date": "2026-03-04",
    });
    const april = await loadCalendar({
      layout: "week",
      "layout.date": "2026-04-20",
    });

    expect(countOf(march)).toBe(1);
    expect(countOf(april)).toBe(0);
    expect(api.requests.tags).toHaveLength(2);
  });

  it("reads the counts again for each window, once", async () => {
    const api = serveCalendarApi();

    await loadCalendar({ layout: "day", "layout.date": "2026-03-04" });
    await loadCalendar({ layout: "day", "layout.date": "2026-03-04" });
    await loadCalendar({ layout: "day", "layout.date": "2026-03-05" });

    expect(api.requests.tags).toHaveLength(2);
  });

  it("forgets a read that failed, so a retry asks the API again", async () => {
    const api = serveCalendarApi();

    api.fail("The API answered 500");

    await expect(loadCalendar(MARCH)).rejects.toThrow("The API answered 500");

    // The reads still running forget themselves as they fail.
    await Promise.allSettled([
      ...CONSTANTS_CACHE.values(),
      ...FACETS_CACHE.values(),
    ]);

    api.recover();

    await expect(loadCalendar(MARCH)).resolves.toMatchObject({
      dataset: { count: 6 },
    });
  });

  it("resolves the link's grouping on a view that reads events, which colors them", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar({
      ...MARCH,
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:body" }],
      "layout.date": "2026-03-04",
    });
    const conjunction = data.events.find(
      (event) => event.id === "event-mars-conjunct-venus",
    );

    expect(data.grouping).toStrictEqual([{ field: "tag:body" }]);
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(1);
    expect(
      conjunction === undefined
        ? []
        : readGroupKeys(
            conjunction,
            ["body"],
            createTagTree(createEventGroupFields(data.facets)),
          ),
    ).toStrictEqual(["body_planet_mars", "body_planet_venus"]);
  });

  describe("the sort", () => {
    const SORTED = {
      ...MARCH,
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:body" }],
      sort: [{ direction: "desc", key: "name" }],
    } as const;
    const LEVELS = [
      { metric: "name", sortDirection: "DESC", sortKey: "METRIC" },
    ];

    it("reads no events and no group order for a timeline that is grouped, as its groups are read one level at a time by the timeline", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar({ ...SORTED, layout: "timeline" });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(data.events).toStrictEqual([]);
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.days).toStrictEqual(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      );
    });

    it("sends the link's sort with an ungrouped timeline's events, with no group order", async () => {
      const api = serveCalendarApi({ tags: [] });
      const data = await loadCalendar({ ...SORTED, layout: "timeline" });

      expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
      expect(data.groups).toBeNull();
    });

    it("sends the link's sort with the table's page, which lists the events itself, with no group order", async () => {
      const api = serveCalendarApi({
        tags: [],
      });
      await loadCalendar({ ...SORTED, layout: "table" });

      expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
    });

    it("reads the table's page over the whole month of its date", async () => {
      const api = serveCalendarApi({ tags: [] });

      await loadCalendar({ ...SORTED, layout: "table" });

      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    });

    it.each(["week", "day"] as const)(
      "sends the link's sort with the %s's events and asks for no order of its groups, which its all-day row reads a level at a time",
      async (layout) => {
        const api = serveCalendarApi({});
        await loadCalendar({ ...SORTED, layout });

        expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
      },
    );

    it("reads no events of its own for a month that is grouped, only the bars' events, sorted as the link sorts, as its groups are read one level at a time by the month", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar({ ...SORTED, layout: "month" });
      const flatCalls = api.requests.calendarEvents.filter(
        isCalendarEventsEventPageCall,
      );

      expect(flatCalls).toHaveLength(1);
      expect(flatCalls[0]?.sorting).toStrictEqual(LEVELS);
      expect(data.events).toStrictEqual([]);
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.extras).toStrictEqual({ days: true });
    });

    it("reads no events of its own when the link names no layout, which opens on the grouped month, only the bars' events", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar({
        ...SORTED,
        layout: undefined,
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
      expect(data.events).toStrictEqual([]);
      expect(data.groups?.query.extras).toStrictEqual({ days: true });
    });

    it.each(["charts", "totals"] as const)(
      "reads no events and no group order for %s that are grouped, as their groups are read one level at a time",
      async (layout) => {
        const api = serveCalendarApi({});
        const data = await loadCalendar({ ...SORTED, layout });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toBeNull();
        expect(data.groups?.query.extras).toMatchObject({
          metrics: expect.arrayContaining(["events"]),
        });
      },
    );

    it.each(["charts", "totals"] as const)(
      "reads no events and no tree for %s without a grouping",
      async (layout) => {
        const api = serveCalendarApi({ tags: [] });
        const data = await loadCalendar({ ...MARCH, layout });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
        expect(data.events).toStrictEqual([]);
        expect(data.groups).toBeNull();
      },
    );

    it("reads a month without a grouping as before: its events, and no tree", async () => {
      const api = serveCalendarApi({ tags: [] });
      const data = await loadCalendar({ ...MARCH, layout: "month" });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall)
          .length,
      ).toBeGreaterThan(0);
      expect(data.events.length).toBeGreaterThan(0);
      expect(data.groups).toBeNull();
    });

    it.each([
      undefined,
      "charts",
      "day",
      "month",
      "table",
      "timeline",
      "totals",
      "week",
    ] as const)(
      "loads a grouped %s with no request the mock API lacks a handler for",
      async (layout) => {
        // The mock API fails a request it has no handler for, as a whole-tree read now is, so the load resolving proves none was sent.
        serveCalendarApi();

        await expect(
          loadCalendar({ ...SORTED, layout }),
        ).resolves.toMatchObject({
          grouping: SORTED.group,
        });
      },
    );

    it("asks for no order when the link holds no sort", async () => {
      const api = serveCalendarApi({ tags: [] });
      await loadCalendar({
        ...SORTED,
        layout: "table",
        sort: undefined,
      });

      expect(api.requests.calendarEvents[0]?.sorting).toBeUndefined();
    });

    it("asks for no order when the sort is by a metric alone, which the API does not order", async () => {
      const api = serveCalendarApi({ tags: [] });

      await loadCalendar({
        ...SORTED,
        layout: "table",
        sort: [{ direction: "asc", key: "metric", metric: "events" }],
      });

      expect(api.requests.calendarEvents[0]?.sorting).toBeUndefined();
    });

    it("asks for no order when the sort has no levels", async () => {
      const api = serveCalendarApi();

      await loadCalendar({ ...SORTED, layout: "week", sort: [] });

      expect(api.requests.calendarEvents[0]?.sorting).toBeUndefined();
    });
  });

  describe("the month's bars", () => {
    const GROUPED_MONTH = {
      group: [{ field: "tag:body" }],
      layout: "month",
      "layout.date": "2026-03-10",
    } as const;
    // Sunday the 8th to Saturday the 14th, which it runs through whole.
    const WHOLE_WEEK: FixtureEvent = {
      end: "2026-03-15T16:00:00.000Z",
      id: "event-whole-week",
      name: "Whole Week",
      note: "Runs through every day of a week",
      start: "2026-03-07T16:00:00.000Z",
      tagIds: [],
      timezone: "America/New_York",
    };
    // Starts on the 9th and ends on the 11th, so it misses the week's first and last days.
    const THREE_DAYS: FixtureEvent = {
      ...WHOLE_WEEK,
      end: "2026-03-11T16:00:00.000Z",
      id: "event-three-days",
      name: "Three Days",
      start: "2026-03-09T16:00:00.000Z",
    };

    it("resolves a grouped month's bars with the events through a whole week, and not those through three days", async () => {
      const api = serveCalendarApi({ events: [WHOLE_WEEK, THREE_DAYS] });
      const data = await loadCalendar(GROUPED_MONTH);

      expect(data.spanning.map((event) => event.id)).toStrictEqual([
        "event-whole-week",
      ]);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });

    it.each([
      ["a grouped week", { layout: "week" }],
      ["a grouped table", { layout: "table" }],
    ] as const)(
      "resolves no bars for %s, and sends no read with the week's span",
      async (_, options) => {
        const api = serveCalendarApi({ events: [WHOLE_WEEK, THREE_DAYS] });
        const data = await loadCalendar({ ...GROUPED_MONTH, ...options });

        expect(data.spanning).toStrictEqual([]);
        expect(
          api.requests.calendarEvents
            .filter(isCalendarEventsEventPageCall)
            .filter(
              (request) =>
                Array.isArray(request.filtering) &&
                request.filtering.some((item) => item.combinator === "OR"),
            ),
        ).toHaveLength(0);
      },
    );

    it("resolves no bars for an ungrouped month, and sends no read with the week's span", async () => {
      const api = serveCalendarApi({
        events: [WHOLE_WEEK, THREE_DAYS],
        tags: [],
      });
      const data = await loadCalendar({ ...GROUPED_MONTH, layout: "month" });

      expect(data.spanning).toStrictEqual([]);
      expect(
        api.requests.calendarEvents
          .filter(isCalendarEventsEventPageCall)
          .filter(
            (request) =>
              Array.isArray(request.filtering) &&
              request.filtering.some((item) => item.combinator === "OR"),
          ),
      ).toHaveLength(0);
    });
  });

  describe("the selection", () => {
    it("asks the table for the columns and tags it shows, and no group order is asked for", async () => {
      const api = serveCalendarApi();

      await loadCalendar({
        ...MARCH,
        filter: EMPTY_EVENT_FILTER,
        group: [{ field: "tag:body" }],
        layout: "table",
        "layout.colors": false,
        open: ["/0:body_planet_venus"],
        "select.columns": ["name", "duration", "tag:body"],
        sort: [{ direction: "asc", key: "name" }],
      });

      const leafCall = api.requests.calendarEvents.find(
        isCalendarEventsEventPageCall,
      );

      expect(leafCall?.selection).toStrictEqual([
        { column: "name" },
        { column: "duration" },
        { tag: "body" },
      ]);
    });

    it("selects the default columns and no tag on a table whose link names none", async () => {
      const api = serveCalendarApi({ tags: [] });

      await loadCalendar({
        ...MARCH,
        layout: "table",
        "layout.colors": false,
      });

      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual([
        { column: "name" },
        { column: "start" },
        { column: "end" },
      ]);
    });

    it("reads no events for a table that is grouped, as its groups are read one level at a time by the table", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({ ...MARCH, layout: "table" });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(data.events).toStrictEqual([]);
      expect(data.page).toBeNull();
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.extras).toMatchObject({
        columns: ["group", "name", "start", "end"],
      });
    });

    it("drops the tags no column shows once colors are off when grouped", async () => {
      serveCalendarApi();

      const data = await loadCalendar({
        ...MARCH,
        filter: EMPTY_EVENT_FILTER,
        group: [{ field: "tag:body" }],
        layout: "table",
        "layout.colors": false,
        open: ["/0:body_planet_venus"],
        "select.columns": ["name", "tag:body"],
      });
      const events =
        data.groups?.store.events.get("/0:body_planet_venus")?.events ?? [];

      expect(events.length).toBeGreaterThan(0);
      expect(
        events.every(
          (event) =>
            event.tags.length > 0 &&
            event.tags.every((tag) => tag.path.startsWith("body_")),
        ),
      ).toBe(true);
    });

    it("keeps tags when an ungrouped table has zero tag columns, because SelectionItemInput omits tags for layout.colors", async () => {
      const api = serveCalendarApi({ tags: [] });

      const data = await loadCalendar({
        ...MARCH,
        layout: "table",
        "layout.colors": false,
      });

      // SelectionItemInput cannot distinguish tags: undefined (layout.colors: true) from tags: []
      // (zero tag columns), so CalendarEventsInputService.toSelection and shapeEvent both leave tags unconstrained.
      expect(data.groups).toBeNull();
      expect(data.events.length).toBeGreaterThan(0);
      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual([
        { column: "name" },
        { column: "start" },
        { column: "end" },
      ]);
      expect(data.events.some((event) => event.tags.length > 0)).toBe(true);
    });

    it("selects nothing on a layout that is not the table, so every event comes whole", async () => {
      const api = serveCalendarApi();

      await loadCalendar({ ...MARCH, "select.columns": ["name"] });

      expect(layoutCalendarCalls(api)[0]?.selection).toBeUndefined();
    });
  });

  it("falls back to every tag root when the link's grouping names only fields the data lacks, or none", async () => {
    serveCalendarApi();

    const fallback = await loadCalendar(MARCH);
    const missing = await loadCalendar({
      ...MARCH,
      group: [{ field: "tag:tag-missing" }],
    });
    const none = await loadCalendar({ ...MARCH, group: [] });

    expect(fallback.grouping.length).toBeGreaterThan(1);
    expect(missing.grouping).toStrictEqual(fallback.grouping);
    expect(none.grouping).toStrictEqual(fallback.grouping);
  });

  it("resolves every tag root on every view, and reads the week's events flat", async () => {
    const api = serveCalendarApi();
    const timeline = await loadCalendar({
      layout: "timeline",
      "layout.date": "2026-03-15",
    });
    const week = await loadCalendar(MARCH);

    expect(week.grouping).toStrictEqual(timeline.grouping);
    expect(week.grouping.length).toBeGreaterThan(1);
    // The timeline reads its groups itself, so the week's is the one flat events read.
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(1);
  });

  describe("the page", () => {
    it("reads the table's first page of a hundred rows when the link names none", async () => {
      const api = serveCalendarApi({ tags: [] });
      const data = await loadCalendar({ ...MARCH, layout: "table" });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        limit: 100,
        page: 1,
      });
      expect(data.page).toMatchObject({ count: 1, limit: 100, page: 1 });
      expect(data.page?.total).toBe(data.events.length);
    });

    it("reads the page and limit the link names, and answers where the page sits", async () => {
      const api = serveCalendarApi({ tags: [] });
      const data = await loadCalendar({
        ...MARCH,
        layout: "table",
        limit: 1,
        page: 2,
      });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        limit: 1,
        page: 2,
      });
      expect(data.events).toHaveLength(1);
      expect(data.page).toMatchObject({ limit: 1, page: 2 });
    });

    it("reads the table's days as the data's zone midnights, so an evening is on its own day", async () => {
      const zone = "America/New_York";
      const event = (id: string, start: string): FixtureEvent => ({
        end: start,
        id,
        name: id,
        note: "",
        start,
        tagIds: ["body_planet_mars"],
        timezone: zone,
      });
      const api = serveCalendarApi({
        events: [
          // 22:00 on 3 March and on 4 March, New York time.
          event("evening-before", "2026-03-04T03:00:00.000Z"),
          event("evening", "2026-03-05T03:00:00.000Z"),
        ],
        tags: [],
      });
      const data = await loadCalendar({
        layout: "table",
        "layout.date": "2026-03-04",
        "layout.end": "2026-03-04",
      });

      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-04", "2026-03-04"]);
      expect(data.events.map((one) => one.id)).toStrictEqual(["evening"]);
      expect(data.page?.total).toBe(data.events.length);
    });

    it("reads every other layout's events a flat page at a time, with no page for the strip", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({ ...MARCH, page: 2 });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        limit: 500,
        page: 1,
      });
      expect(data.page).toBeNull();
    });

    describe("the pages of a flat list", () => {
      const MARCH_12 = "2026-03-12T14:00:00.000Z";
      const BUSY = {
        ...MARCH,
        filter: EMPTY_EVENT_FILTER,
        "layout.date": "2026-03-12",
      } as const;

      it("reads every page of a flat week in turn, never past the last, and resolves with the events of all of them", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents(MARCH_12, 1001),
        });
        const data = await loadCalendar(BUSY);

        expect(data.events).toHaveLength(1001);
        expect(
          api.requests.calendarEvents
            .filter(isCalendarEventsEventPageCall)
            .map((request) => request.pagination),
        ).toStrictEqual([
          { limit: 500, page: 1 },
          { limit: 500, page: 2 },
          { limit: 500, page: 3 },
        ]);
      });

      it("reads every page while the first shows nothing in the days, so an empty answer is true", async () => {
        const api = serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T14:00:00.000Z", 600),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });
        const data = await loadCalendar({
          ...BUSY,
          layout: "day",
          "layout.date": "2026-03-12",
          sort: [{ direction: "asc", key: "start" }],
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(2);
        expect(data.events).toHaveLength(601);
        expect(data.emptiness).toBeNull();
      });

      it("reads no events on a metric layout, whatever it holds", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents("2026-03-11T01:00:00.000Z", 1100),
          tags: [],
        });

        await loadCalendar({
          ...BUSY,
          layout: "charts",
          "layout.date": "2026-03-12",
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
      });

      it("draws no empty notice on a metric layout with no groups, which reads no events", async () => {
        const { visible } = getLayoutDays(
          "charts",
          new Date("2026-03-01T00:00:00.000Z"),
        );
        const hour = 3_600_000;

        serveCalendarApi({
          events: [
            ...createBusyEvents(
              new Date(visible.start.getTime() - 20 * hour).toISOString(),
              600,
            ),
            ...createBusyEvents(
              new Date(visible.start.getTime() + hour).toISOString(),
              1,
            ).map((one) => ({ ...one, id: "visible" })),
          ],
          tags: [],
        });

        const data = await loadCalendar({ ...BUSY, layout: "charts" });

        expect(data.emptiness).toBeNull();
      });

      it("reads every page though the first shows no event in the days, and names the days empty beyond the data", async () => {
        const api = serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000),
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                id: `${one.id}-again`,
              }),
            ),
          ],
        });
        const data = await loadCalendar({
          ...BUSY,
          layout: "day",
          "layout.date": "2026-03-12",
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(4);
        expect(data.events).toHaveLength(2000);
        expect(data.emptiness).toMatchObject({ kind: "range" });
      }, 60_000);

      it("draws no empty notice when only a page after the second holds an event in the days", async () => {
        serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });

        const data = await loadCalendar({
          ...BUSY,
          layout: "day",
          "layout.date": "2026-03-12",
        });

        expect(data.events).toHaveLength(1001);
        expect(data.emptiness).toBeNull();
      });

      it("names the filter when no page holds an event in the days the filter lets through, though an unfiltered one is there", async () => {
        serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                tagIds: ["body_planet_venus"],
              }),
            ),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });

        const data = await loadCalendar({
          ...BUSY,
          filter: {
            combinator: "and",
            id: "group",
            rules: [
              {
                id: "rule",
                operator: "is_any_of",
                path: ["tag:body"],
                type: "rule",
                value: ["body_planet_venus"],
              },
            ],
            type: "group",
          },
          layout: "day",
          "layout.date": "2026-03-12",
        });

        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      });
    });

    it("reads the table's page and days for a link with no layout at a phone's width and no tag roots", async () => {
      const api = serveCalendarApi({ tags: [] });
      setViewportWidth(375);

      const data = await loadCalendar({ "layout.date": "2026-03-15" });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        limit: 100,
        page: 1,
      });
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(data.page).toMatchObject({ limit: 100, page: 1 });
    });
  });

  describe("the empty notice", () => {
    const DAY = { layout: "day", "layout.date": "2026-03-12" } as const;
    const VENUS = {
      combinator: "and" as const,
      id: "group",
      rules: [
        {
          id: "rule",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule" as const,
          value: ["body_planet_venus"],
        },
      ],
      type: "group" as const,
    };

    it("probes the unfiltered events with a one-row page over the shown days alone", async () => {
      const api = serveCalendarApi({
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
      });
      const data = await loadCalendar({ ...DAY, filter: VENUS });
      const { visible } = getLayoutDays(
        "day",
        parseCalendarDate("2026-03-12", new Date()),
      );
      const probe = api.requests.calendarEvents.findLast(
        isCalendarEventsEventPageCall,
      );

      expect(data.emptiness).toStrictEqual({ kind: "filter" });
      expect(probe?.pagination).toStrictEqual({ limit: 1, page: 1 });
      expect(probe?.filtering).toHaveLength(1);
      expect(readCalendarEventsDays(probe?.filtering)).toStrictEqual([
        visible.start.toISOString().slice(0, 10),
        new Date(visible.end.getTime() - 1).toISOString().slice(0, 10),
      ]);
    });

    it("names no match when no event of any kind is in the shown days", async () => {
      serveCalendarApi({
        events: [
          ...createBusyEvents("2026-03-01T14:00:00.000Z", 1),
          ...createBusyEvents("2026-03-20T14:00:00.000Z", 1).map((one) => ({
            ...one,
            id: "later",
          })),
        ],
      });

      const data = await loadCalendar({ ...DAY, filter: VENUS });

      expect(data.emptiness).toStrictEqual({ kind: "match" });
    });

    it("sends the day outside the data to its nearest covered day", async () => {
      serveCalendarApi({
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
      });

      const data = await loadCalendar({
        ...DAY,
        "layout.date": "2026-06-12",
      });

      expect(data.emptiness).toMatchObject({ kind: "range" });
    });
  });

  it("reads the days the view shows around the day, a day wider either side", async () => {
    const api = serveCalendarApi({ tags: [] });
    await loadCalendar({
      layout: "table",
      "layout.date": "2026-03-15",
      "layout.end": "2026-03-24",
      "layout.scale": "week",
    });

    expect(
      readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
    ).toStrictEqual(["2026-03-15", "2026-03-24"]);
  });

  it("keeps only the most recent windows, reading the oldest again", async () => {
    const api = serveCalendarApi();
    const day = (offset: number): string =>
      `2026-03-${String(offset + 1).padStart(2, "0")}`;

    // Past the reads the loader keeps, the first window has been let go.
    await Array.from({ length: 26 }, (_, offset) => day(offset)).reduce(
      async (previous, date) => {
        await previous;
        await loadCalendar({ layout: "day", "layout.date": date });
      },
      Promise.resolve(),
    );

    const reads = api.requests.tags.length;

    await loadCalendar({ layout: "day", "layout.date": day(0) });

    expect(api.requests.tags).toHaveLength(reads + 1);
  });

  describe("a date group the layout does not offer", () => {
    const DORMANT = { field: "during-day" };

    it("sends the request of a link with no group, in a week", async () => {
      const api = serveCalendarApi();
      const plain = await loadCalendar(MARCH);
      // Another week, as an identical read is answered from the cache.
      const dormant = await loadCalendar({
        ...MARCH,
        group: [DORMANT],
        "layout.date": "2026-03-22",
      });

      expect(dormant.grouping).toStrictEqual(plain.grouping);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(2);
    });

    it("loads a month as it does a link with no group", async () => {
      serveCalendarApi();

      const plain = await loadCalendar({ ...MARCH, layout: "month" });
      const dormant = await loadCalendar({
        ...MARCH,
        group: [DORMANT],
        layout: "month",
      });

      expect(dormant.grouping).toStrictEqual(plain.grouping);
      expect(dormant.groups?.query).toStrictEqual(plain.groups?.query);
    });

    it("keeps the tag levels beside it", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...MARCH,
        group: [DORMANT, { field: "tag:body" }],
      });

      expect(data.grouping).toStrictEqual([{ field: "tag:body" }]);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });

    it("loads a link with no layout as the month a desktop opens on, which divides by date", async () => {
      serveCalendarApi();

      const plain = await loadCalendar({ "layout.date": "2026-03-15" });
      const dormant = await loadCalendar({
        group: [DORMANT],
        "layout.date": "2026-03-15",
      });

      expect(dormant.grouping).toStrictEqual(plain.grouping);
    });

    it("loads a link with no layout and no group as it does the month, on a desktop", async () => {
      const api = serveCalendarApi();
      const plain = await loadCalendar({ "layout.date": "2026-03-15" });
      const month = await loadCalendar({
        layout: "month",
        "layout.date": "2026-03-15",
      });

      expect(plain.grouping).toStrictEqual(month.grouping);
      expect(plain.groups?.query).toStrictEqual(month.groups?.query);
      expect(plain.spanning).toStrictEqual(month.spanning);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });

    it("loads a link with no layout as the table a phone opens on, which groups by it", async () => {
      serveCalendarApi();
      setViewportWidth(375);

      const data = await loadCalendar({
        group: [DORMANT],
        "layout.date": "2026-03-15",
      });

      expect(data.grouping).toStrictEqual([DORMANT]);
    });

    it("keeps the weekday and hour in the timeline and sets the rest aside", async () => {
      serveCalendarApi();

      const data = await loadCalendar({
        group: [DORMANT, { field: "weekday" }, { field: "end-hour" }],
        layout: "timeline",
        "layout.date": "2026-03-15",
      });

      expect(data.grouping).toStrictEqual([
        { field: "weekday" },
        { field: "end-hour" },
      ]);
    });
  });

  describe("the metrics", () => {
    const TOTALS = {
      group: [{ field: "tag:body" }],
      layout: "totals",
      "layout.date": "2026-03-04",
    } as const;

    it("reads a metric layout's metrics over the table's days, with the default metrics, and reports the layout", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(TOTALS);

      expect(data.layout).toBe("totals");
      expect(data.metrics?.days).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(data.metrics?.metrics).toStrictEqual([
        "events",
        "unique-names",
        "unique-tags",
        "days-with-events",
        "duration",
        "average-duration",
        "longest-duration",
      ]);
      expect(data.metrics?.data.total.map((value) => value.metric)).toContain(
        "events",
      );
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads the days through the last the link names, and under the filter the events are read through", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...TOTALS,
        filter: RETROGRADE_FILTER,
        "layout.end": "2026-03-07",
      });
      const totals = api.requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(data.metrics?.days).toStrictEqual(["2026-03-04", "2026-03-07"]);
      expect(totals?.filtering).toStrictEqual([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-04", "2026-03-07"],
        },
        {
          field: "planetary",
          operator: "IS_ANY_OF",
          values: ["planetary_direction_retrograde"],
        },
      ]);
    });

    it("reads the metrics the link names, and one a sort orders by without totalling it", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...TOTALS,
        layout: "charts",
        "select.metrics": ["unique-names", "first-start"],
        sort: [{ direction: "asc", key: "count" }],
      });
      const totals = api.requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(data.metrics?.metrics).toStrictEqual(["unique-names"]);
      expect(data.metrics?.readMetrics).toStrictEqual([
        "unique-names",
        "events",
      ]);
      expect(readCalendarEventsMetrics(totals?.selection)).toStrictEqual([
        "unique-names",
        "events",
      ]);
      expect(
        data.metrics?.data.total.map((value) => value.metric),
      ).toStrictEqual(["unique-names"]);
    });

    it("compares with the period before only when the link compares and the grouping allows", async () => {
      const api = serveCalendarApi();
      const comparable = await loadCalendar({
        ...TOTALS,
        group: [{ field: "weekday" }],
        "layout.compare": true,
      });
      const dateGrouped = await loadCalendar({
        ...TOTALS,
        group: [{ field: "month" }],
        "layout.compare": true,
      });
      const plain = await loadCalendar({
        ...TOTALS,
        group: [{ field: "weekday" }],
      });

      expect(
        api.requests.calendarEvents
          .filter(isCalendarEventsTotalsCall)
          .map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-31"],
        ["2026-01-29", "2026-02-28"],
      ]);
      expect(comparable.metrics?.data.total[0]?.previous).toBe(1);
      expect(dateGrouped.metrics?.data.total[0]?.previous).toBeNull();
      expect(plain.metrics?.data.total[0]?.previous).toBeNull();
    });

    it("reads the same metrics once for two loads", async () => {
      const api = serveCalendarApi();

      await loadCalendar(TOTALS);
      await loadCalendar({ ...TOTALS, "layout.ad": "e" });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads no metrics and no catalog for a layout that is not a metric one", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...MARCH,
        "select.metrics": ["events"],
      });

      expect(data.layout).toBe("week");
      expect(data.metrics).toBeNull();
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(0);
      expect(api.requests.catalog).toBe(0);
    });

    it("reports the layout a link with none opens on", async () => {
      serveCalendarApi();

      const desktop = await loadCalendar({ "layout.date": "2026-03-15" });

      setViewportWidth(375);

      const phone = await loadCalendar({ "layout.date": "2026-03-15" });

      expect(desktop.layout).toBe("month");
      expect(phone.layout).toBe("table");
    });

    it("fails the load when the metrics could not be read, and reads again on the next", async () => {
      const api = serveCalendarApi({ metricsError: "The metrics are down" });

      await expect(loadCalendar(TOTALS)).rejects.toThrow(
        "The metrics are down",
      );

      serveCalendarApi();

      await expect(loadCalendar(TOTALS)).resolves.toMatchObject({
        metrics: { days: ["2026-03-01", "2026-03-31"] },
      });
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
    });

    it("sends a metric layout's totals and its groups in the same single HTTP request", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...TOTALS,
        group: [{ field: "weekday" }],
        "layout.compare": true,
      });

      expect(api.requests.calendarEventsBatches).toBe(2);
      expect(layoutCalendarCalls(api)).toHaveLength(4);
      expect(
        api.requests.calendarEvents.filter(
          (call) => Array.isArray(call.grouping) && call.grouping.length > 0,
        ),
      ).toHaveLength(2);
      expect(
        layoutCalendarCalls(api).filter(
          (call) =>
            !Array.isArray(call.grouping) &&
            Array.isArray(call.selection) &&
            call.selection.some((item) => typeof item.metric === "string"),
        ),
      ).toHaveLength(2);
      expect(data.groups?.store.levels.get("")?.nodes.length).toBeGreaterThan(
        0,
      );
      expect(data.metrics?.data.total[0]).toStrictEqual({
        metric: "events",
        previous: 1,
        value: 4,
      });
    });

    it("fails the load when the catalog could not be read", async () => {
      serveCalendarApi({ catalogError: "The catalog is down" });

      await expect(loadCalendar(TOTALS)).rejects.toThrow("The catalog is down");
    });
  });

  describe("the group tree", () => {
    const LEVELS = [{ field: "year" }, { field: "month" }];
    const GROUPED = {
      group: LEVELS,
      "layout.date": "2026-03-15",
    } as const;
    const VENUS = {
      combinator: "and" as const,
      id: "group",
      rules: [
        {
          id: "rule",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule" as const,
          value: ["body_planet_venus"],
        },
      ],
      type: "group" as const,
    };

    it.each(["month", "timeline", "table", "charts", "totals"] as const)(
      "reads the tree of a grouped %s, the top level alone when nothing is open",
      async (layout) => {
        const api = serveCalendarApi();
        const data = await loadCalendar({ ...GROUPED, layout });

        expect(api.requests.calendarEvents.length).toBeGreaterThanOrEqual(1);
        expect(
          readCalendarEventsOpenKeys(api.requests.calendarEvents[0]?.filtering),
        ).toStrictEqual([]);
        expect(data.groups?.store.key).toBe(JSON.stringify(data.groups?.query));
        expect(data.groups?.store.levels.get("")?.nodes.length).toBeGreaterThan(
          0,
        );
      },
    );

    it.each(["week", "day"] as const)(
      "reads no tree for a grouped %s",
      async (layout) => {
        const api = serveCalendarApi();
        const data = await loadCalendar({ ...GROUPED, layout });

        expect(data.groups).toBeNull();
        expect(
          api.requests.calendarEvents.filter(isCalendarEventsGroupCall),
        ).toHaveLength(0);
      },
    );

    it("reads the month's tree by the month's request: every day counted, calendar-sized pages", async () => {
      const api = serveCalendarApi();

      await loadCalendar({ ...GROUPED, layout: "month" });

      expect(layoutCalendarCalls(api)[0]).toMatchObject({
        pagination: { limit: 500, page: 1 },
      });
      expect(
        api.requests.calendarEvents.some(
          (call) =>
            Array.isArray(call.grouping) &&
            call.grouping.length === 1 &&
            Array.isArray(call.grouping[0]) &&
            call.grouping[0][0] === "during_day",
        ),
      ).toBe(true);
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(
        toDays(
          getLayoutDays("month", parseCalendarDate("2026-03-15", new Date()))
            .read,
        ),
      );
    });

    it("reads the table's tree over the whole month, by the page and rows the link names, with the columns counted", async () => {
      const api = serveCalendarApi();

      await loadCalendar({
        ...GROUPED,
        layout: "table",
        limit: 1,
        page: 1,
        "select.columns": ["name", "duration"],
      });

      expect(layoutCalendarCalls(api)[0]).toMatchObject({
        pagination: { limit: 1, page: 1 },
      });
      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual(
        expect.arrayContaining([
          { column: "name" },
          { column: "duration" },
          { metric: "events" },
        ]),
      );
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    });

    it("reads only the table's first page of groups, where the month's and the timeline's read every page", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...GROUPED,
        group: [{ field: "month" }],
        layout: "table",
        limit: 1,
      });

      expect(layoutCalendarCalls(api)).toHaveLength(1);
      expect(data.groups?.store.levels.get("")?.page.count).toBeGreaterThan(1);
    });

    it("reads the metric layouts' tree with the metrics they read, those a sort orders by too, from one catalog read", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...GROUPED,
        layout: "charts",
        "select.metrics": ["unique-names"],
        sort: [{ direction: "asc", key: "metric", metric: "duration" }],
      });

      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual(
        expect.arrayContaining([
          { metric: "unique-names" },
          { metric: "duration" },
          { metric: "events" },
        ]),
      );
      expect(data.metrics?.readMetrics).toStrictEqual([
        "unique-names",
        "duration",
      ]);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads the table's tree for a link with no layout at a phone's width, and the month's on a desktop", async () => {
      const api = serveCalendarApi();

      await loadCalendar({ ...GROUPED });

      const afterMonth = api.requests.calendarEvents.length;

      expect(
        api.requests.calendarEvents
          .slice(0, afterMonth)
          .some(
            (call) =>
              Array.isArray(call.grouping) &&
              Array.isArray(call.grouping[0]) &&
              call.grouping[0][0] === "during_day",
          ),
      ).toBe(true);

      setViewportWidth(375);
      await loadCalendar({ ...GROUPED });

      expect(api.requests.calendarEvents[afterMonth]?.selection).toStrictEqual(
        expect.arrayContaining([
          { column: "name" },
          { column: "start" },
          { column: "end" },
          { metric: "events" },
        ]),
      );
    });

    it("reads no tree without a grouping", async () => {
      const api = serveCalendarApi({ tags: [] });
      const data = await loadCalendar({
        ...GROUPED,
        group: [],
        layout: "table",
      });

      expect(data.groups).toBeNull();
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsGroupCall),
      ).toHaveLength(0);
    });

    it("reads the groups open everywhere, and those open on a day for the month alone", async () => {
      const api = serveCalendarApi();
      const open = ["/0:year_2026", "2026-03-04/0:year_2026/1:month_2026_03"];

      await loadCalendar({ ...GROUPED, layout: "month", open });

      const monthOpenKeys = layoutCalendarCalls(api)
        .filter(
          (call) =>
            !(
              Array.isArray(call.grouping) &&
              Array.isArray(call.grouping[0]) &&
              call.grouping[0][0] === "during_day"
            ) &&
            !(
              isCalendarEventsEventPageCall(call) &&
              readCalendarEventsOpenKeys(call.filtering).length === 0
            ),
        )
        .map((call) => readCalendarEventsOpenKeys(call.filtering));

      expect(monthOpenKeys).toStrictEqual([
        [],
        ["year_2026"],
        ["year_2026", "month_2026_03"],
      ]);

      const beforeTable = api.requests.calendarEvents.length;

      await loadCalendar({ ...GROUPED, layout: "table", open });

      const tableOpenKeys = api.requests.calendarEvents
        .slice(beforeTable)
        .map((call) => readCalendarEventsOpenKeys(call.filtering));

      expect(tableOpenKeys).toStrictEqual([[], ["year_2026"]]);
    });

    it("reads an open group the data lacks once, and keeps it as a level with no groups", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar({
        ...GROUPED,
        group: [...LEVELS, { field: "day" }],
        layout: "table",
        open: ["/0:year_2026", "/0:year_2026/1:month_2027_01"],
      });

      expect(api.requests.calendarEventsBatches).toBe(2);
      expect(layoutCalendarCalls(api)).toHaveLength(3);
      expect(
        data.groups?.store.levels.get("/0:year_2026/1:month_2027_01")?.nodes,
      ).toHaveLength(0);
      expect(
        data.groups === null
          ? null
          : findMissing(
              data.groups.store,
              ["/0:year_2026", "/0:year_2026/1:month_2027_01"],
              3,
            ),
      ).toStrictEqual({ events: [], parents: [] });
    });

    it("sends the bars' events while the tree is still being read, not after it", async () => {
      const api = serveCalendarApi({ groupPagesDelay: 50 });

      await loadCalendar({ ...GROUPED, layout: "month" });

      expect(api.pending.groupPagesAtEventPage[0]).toBeGreaterThan(0);
    });

    it("fails the load when the groups could not be read", async () => {
      serveCalendarApi({ groupPagesError: "The groups are down" });

      await expect(
        loadCalendar({ ...GROUPED, layout: "month" }),
      ).rejects.toThrow("The groups are down");
    });

    it("fails the load once when the groups and the metrics both fail, with no read left unhandled", async () => {
      serveCalendarApi({
        groupPagesError: "The groups are down",
        metricsError: "The metrics are down",
      });

      await expect(
        loadCalendar({ ...GROUPED, layout: "charts" }),
      ).rejects.toThrow(/are down/u);

      // A failure the load did not wait for would surface as an unhandled rejection by now.
      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    });

    it("fails the load when the bars' events fail, with the groups read beside them", async () => {
      const api = serveCalendarApi();

      api.fail("The events are down");

      await expect(
        loadCalendar({ ...GROUPED, layout: "month" }),
      ).rejects.toThrow("The events are down");
    });

    describe("the empty notice of a tree with no groups", () => {
      it("names the filter when the filter emptied the groups and events were there without it", async () => {
        serveCalendarApi({
          events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
        });

        const data = await loadCalendar({
          ...GROUPED,
          filter: VENUS,
          layout: "month",
        });

        expect(data.groups?.store.levels.get("")?.page.total).toBe(0);
        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      });

      it("names no match when there are no events at all in the days", async () => {
        serveCalendarApi();

        const data = await loadCalendar({
          ...GROUPED,
          filter: VENUS,
          layout: "table",
          "layout.date": "2026-05-10",
        });

        expect(data.emptiness).toStrictEqual({ kind: "match" });
      });

      it.each(["month", "timeline", "table", "charts", "totals"] as const)(
        "names nothing for a %s whose top level has groups",
        async (layout) => {
          serveCalendarApi();

          const data = await loadCalendar({ ...GROUPED, layout });

          expect(data.emptiness).toBeNull();
        },
      );

      it("names a month outside the data's range, as for any empty days", async () => {
        serveCalendarApi();

        const data = await loadCalendar({
          ...GROUPED,
          layout: "month",
          "layout.date": "2026-09-10",
        });

        expect(data.emptiness).toMatchObject({ kind: "range" });
      });
    });
  });

  describe("a load nobody waits for", () => {
    it("stops reading the pages that remain when its signal is aborted, and rejects", async () => {
      const api = serveCalendarApi({ events: WEEK_LONG_EVENTS });
      const firstPage = api.hold("eventPages");
      const controller = new AbortController();
      const loading = loadCalendar(MARCH_MONTH, controller.signal);

      await firstPage.requested;
      controller.abort();
      firstPage.release();

      await expect(loading).rejects.toMatchObject({ name: "AbortError" });

      await api.settle();

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });

    it("stops the other reads of the load when one fails", async () => {
      const api = serveCalendarApi({
        events: WEEK_LONG_EVENTS,
        groupPagesError: "The groups are down",
      });
      const firstEventPage = api.hold("eventPages");
      const firstGroupPage = api.hold("groupPages");
      const loading = loadCalendar(MARCH_MONTH);

      await Promise.all([firstEventPage.requested, firstGroupPage.requested]);
      firstGroupPage.release();

      try {
        await expect(loading).rejects.toThrow("The groups are down");
      } finally {
        firstEventPage.release();
      }

      await api.settle();

      // Only the first page, already requested when the groups failed, was sent.
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });
  });
});
