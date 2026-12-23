import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import {
  isCalendarEventsEventPageCall,
  readCalendarEventsDays,
  readCalendarEventsOpenKeys,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../testing/calendar/calendar-fixture";
import { EMPTY_EVENT_FILTER } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { loadCalendar } from "../../calendar-loader.utilities";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";

// A week, whose hour grid reads its events flat; a grouped month reads none.
const MARCH = { layout: "calendar-week", "layout.date": "2026-03-15" } as const;

const client = createTestQueryClient();

describe(loadCalendar, () => {
  beforeEach(() => {
    client.clear();
  });

  it("shows every event when the link holds an empty filter", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar(client, {
      ...MARCH,
      filter: EMPTY_EVENT_FILTER,
    });
    const call = api.requests.calendarEvents.find(
      isCalendarEventsEventPageCall,
    );

    expect(data.events.length).toBeGreaterThan(1);
    // A week reads only the events starting or ending on its days, beside the date range.
    expect(call?.filtering).toHaveLength(2);
    expect(readCalendarEventsDays(call?.filtering)).toHaveLength(2);
  });

  it("reads the events with the filter the link holds, as the API's input", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar(client, {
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
        operator: "IS_ANY_OF",
        values: readCalendarEventsOpenKeys(call?.filtering),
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

  describe("the page", () => {
    describe("the pages of a flat list", () => {
      const MARCH_12 = "2026-03-12T14:00:00.000Z";
      const BUSY = {
        ...MARCH,
        filter: EMPTY_EVENT_FILTER,
        "layout.date": "2026-03-12",
      } as const;

      it("reads a flat week's events only where they start or end on its days, on every page", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents(MARCH_12, 1001),
        });

        await loadCalendar(client, BUSY);

        const pages = api.requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        );

        expect(pages).toHaveLength(3);
        for (const page of pages) {
          expect(readCalendarEventsOpenKeys(page.filtering)).toContain(
            "day_2026_03_12",
          );
          expect(readCalendarEventsOpenKeys(page.filtering)).toContain(
            "end_day_2026_03_13",
          );
        }
      });

      it("reads no start or end keys on an ungrouped table or timeline, which read every event of the period", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents(MARCH_12, 3),
          tags: [],
        });

        await loadCalendar(client, { ...BUSY, layout: "timeline" });
        await loadCalendar(client, { ...BUSY, layout: "table" });

        for (const call of api.requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        )) {
          expect(readCalendarEventsOpenKeys(call.filtering)).toStrictEqual([]);
        }
      });

      it("reads every page while the first shows nothing in the days, so an empty answer is true", async () => {
        // 600 events end at the midnight a day opens on: the API sends them, and the day shows none.
        const api = serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T14:00:00.000Z", 600).map((one) => ({
              ...one,
              end: "2026-03-12T04:00:00.000Z",
            })),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });
        const data = await loadCalendar(client, {
          ...BUSY,
          layout: "calendar-day",
          "layout.date": "2026-03-12",
          sort: [{ direction: "asc", key: "start" }],
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(2);
        expect(data.events.map((event) => event.id)).toStrictEqual(["visible"]);
        expect(data.emptiness).toBeNull();
      });

      it("reads every page though the first shows no event in the days, and names the days empty beyond the data", async () => {
        // The bulk ends at the midnight the day opens on: the API sends it, and the day shows none of it.
        // Ungrouped, so the day's own read is the events' pages, not a tree's top level, which would count the bulk.
        const api = serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000),
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                id: `${one.id}-again`,
              }),
            ),
          ].map((one) => ({ ...one, end: "2026-03-12T04:00:00.000Z" })),
          tags: [],
        });
        const data = await loadCalendar(client, {
          ...BUSY,
          layout: "calendar-day",
          "layout.date": "2026-03-12",
        });

        // Four pages of the starts-or-ends read, then the one-row probe for events running through the day.
        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(5);
        expect(data.events).toHaveLength(0);
        expect(data.emptiness).toMatchObject({ kind: "range" });
      }, 60_000);

      it("draws no empty notice when only a page after the second holds an event in the days", async () => {
        serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                end: "2026-03-12T04:00:00.000Z",
              }),
            ),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });

        const data = await loadCalendar(client, {
          ...BUSY,
          layout: "calendar-day",
          "layout.date": "2026-03-12",
        });

        expect(data.events.map((event) => event.id)).toStrictEqual(["visible"]);
        expect(data.emptiness).toBeNull();
      });
    });
  });

  describe("the empty notice of a week or day holding only events that run through it", () => {
    // Starts before March 2026's weeks and ends after them, so no day of the week starts or ends it.
    const RUNS_THROUGH: FixtureEvent = {
      end: "2026-03-31T12:00:00.000Z",
      id: "event-runs-through",
      name: "Runs through",
      note: "",
      start: "2026-03-01T12:00:00.000Z",
      tagIds: [],
      timezone: "America/New_York",
    };

    // Ends at the midnight the first shown day opens on: the groups count it, the edges do not.
    const ENDS_AT_MIDNIGHT: FixtureEvent = {
      ...RUNS_THROUGH,
      end: "2026-03-15T04:00:00.000Z",
      id: "event-ends-at-midnight",
      name: "Ends at midnight",
      start: "2026-03-14T12:00:00.000Z",
    };
    // Starts on the first shown day, so an edge read finds it in a week and a day alike.
    const STARTS_ON_FIRST: FixtureEvent = {
      ...RUNS_THROUGH,
      end: "2026-03-15T18:00:00.000Z",
      id: "event-starts-on-first",
      name: "Starts on first",
      start: "2026-03-15T12:00:00.000Z",
    };

    it.each([
      ["a grouped week", MARCH, undefined],
      ["an ungrouped week", { ...MARCH, layout: "calendar-week" }, []],
      ["a grouped day", { ...MARCH, layout: "calendar-day" }, undefined],
      ["an ungrouped day", { ...MARCH, layout: "calendar-day" }, []],
    ] as const)(
      "names nothing for %s holding only an event running through it",
      async (_, link, tags) => {
        serveCalendarApi(
          tags === undefined
            ? { events: [RUNS_THROUGH] }
            : { events: [RUNS_THROUGH], tags },
        );

        const data = await loadCalendar(client, link);

        expect(data.groups === null).toBe(tags !== undefined);
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toBeNull();
      },
    );

    it.each([
      ["a grouped week", MARCH],
      ["a grouped day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "names the empty notice for %s holding only an event that ends at the midnight it opens on",
      async (_, link) => {
        serveCalendarApi({ events: [ENDS_AT_MIDNIGHT] });

        const data = await loadCalendar(client, link);

        // The one event starts the day before the week, so the dataset ends outside it: a range notice.
        expect(data.groups).not.toBeNull();
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toMatchObject({ kind: "range" });
      },
    );

    it.each([
      ["a grouped week", MARCH],
      ["a grouped day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "names the filter for %s when it hides an event ending later than one at the midnight it opens on",
      async (_, link) => {
        serveCalendarApi({ events: [ENDS_AT_MIDNIGHT, STARTS_ON_FIRST] });

        // Neither fixture holds a tag, so the filter hides both.
        const data = await loadCalendar(client, {
          ...link,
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
        });

        expect(data.groups).not.toBeNull();
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      },
    );

    it.each([
      ["a grouped week", MARCH],
      ["a grouped day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "draws no empty notice for %s holding only an event that starts on its first day",
      async (_, link) => {
        serveCalendarApi({ events: [STARTS_ON_FIRST] });

        const data = await loadCalendar(client, link);

        expect(data.groups).not.toBeNull();
        expect(data.events.map((event) => event.id)).toStrictEqual([
          "event-starts-on-first",
        ]);
        expect(data.emptiness).toBeNull();
      },
    );
  });
});
