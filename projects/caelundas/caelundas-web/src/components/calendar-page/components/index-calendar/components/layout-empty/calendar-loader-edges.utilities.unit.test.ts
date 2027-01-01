import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import {
  isCalendarEventsEventPageCall,
  readCalendarEventsDays,
  readCalendarEventsOpenKeys,
  serveCalendarApi,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../testing/calendar/calendar-fixture";
import {
  dateRule,
  filterRule,
} from "../../../../../../../testing/event-filters";
import { loadCalendar } from "../../calendar-loader.utilities";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";

// A week, whose hour grid reads its events; a grouped month reads none.
const MARCH = {
  filtering: { rules: [dateRule("2026-03-15")] },
  layout: "calendar-week",
} as const;

const client = createTestQueryClient();

describe(loadCalendar, () => {
  beforeEach(() => {
    client.clear();
  });

  it("shows every event when the link holds an empty filter", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar(client, {
      ...MARCH,
    });
    const call = api.requests.calendarEvents.find(
      isCalendarEventsEventPageCall,
    );

    expect(data.events.length).toBeGreaterThan(1);
    expect(call?.filtering).toHaveLength(1);
    expect(readCalendarEventsDays(call?.filtering)).toHaveLength(2);
  });

  it("reads the events with the filter the link holds, as the API's input", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar(client, {
      ...MARCH,
      filtering: {
        rules: [
          filterRule("body", "IS", ["body-venus"]),
          dateRule("2026-03-04"),
        ],
      },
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
        values: ["body-venus"],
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
        filtering: { rules: [dateRule("2026-03-12")] },
      } as const;

      it("reads every page of a day's whole week, which its neighbors are drawn from", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents(MARCH_12, 1001),
        });

        await loadCalendar(client, { ...BUSY, layout: "calendar-day" });

        const pages = api.requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        );

        expect(pages).toHaveLength(3);
        for (const page of pages) {
          expect(readCalendarEventsDays(page.filtering)).toStrictEqual([
            "2026-03-08",
            "2026-03-14",
          ]);
        }
      });

      it("reads no start or end keys on an ungrouped table or timeline, which read every event of the period", async () => {
        const api = serveCalendarApi({
          attributes: [],
          events: createBusyEvents(MARCH_12, 3),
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
          filtering: { rules: [dateRule("2026-03-12")] },
          layout: "calendar-day",
          sorting: { facets: [{ field: "start", order: "ASCENDING" }] },
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(2);
        expect(data.events.map((event) => event.id)).toStrictEqual(["visible"]);
        expect(data.emptiness).toBeNull();
      });

      it("reads every page though the first shows no event in the days, and names the days empty beyond the data", async () => {
        // The bulk ends at the midnight the day opens on: the API sends it, and the day shows none of it.
        const api = serveCalendarApi({
          attributes: [],
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000),
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                id: `${one.id}-again`,
              }),
            ),
          ].map((one) => ({ ...one, end: "2026-03-12T04:00:00.000Z" })),
        });
        const data = await loadCalendar(client, {
          ...BUSY,
          filtering: { rules: [dateRule("2026-03-12")] },
          layout: "calendar-day",
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(4);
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
          filtering: { rules: [dateRule("2026-03-12")] },
          layout: "calendar-day",
        });

        expect(data.events.map((event) => event.id)).toStrictEqual(["visible"]);
        expect(data.emptiness).toBeNull();
      });
    });
  });

  describe("the empty notice of a week or day", () => {
    // Starts before March 2026's weeks and ends after them, so no day of the week starts or ends it.
    const RUNS_THROUGH: FixtureEvent = {
      attributeIds: [],
      end: "2026-03-31T12:00:00.000Z",
      id: "event-runs-through",
      name: "Runs through",
      note: "",
      start: "2026-03-01T12:00:00.000Z",
      timezone: "America/New_York",
    };

    // Ends at the midnight the first shown day opens on: the week read holds it, and no shown day does.
    const ENDS_AT_MIDNIGHT: FixtureEvent = {
      ...RUNS_THROUGH,
      end: "2026-03-15T04:00:00.000Z",
      id: "event-ends-at-midnight",
      name: "Ends at midnight",
      start: "2026-03-14T12:00:00.000Z",
    };
    // Starts on the first shown day, of the week and of the day alike.
    const STARTS_ON_FIRST: FixtureEvent = {
      ...RUNS_THROUGH,
      end: "2026-03-15T18:00:00.000Z",
      id: "event-starts-on-first",
      name: "Starts on first",
      start: "2026-03-15T12:00:00.000Z",
    };

    it.each(["calendar-week", "calendar-day"] as const)(
      "names nothing for a %s holding only an event running through it",
      async (layout) => {
        serveCalendarApi({ events: [RUNS_THROUGH] });

        const data = await loadCalendar(client, { ...MARCH, layout });

        expect(data.groups).toBeNull();
        expect(data.events.map(({ id }) => id)).toStrictEqual([
          "event-runs-through",
        ]);
        expect(data.emptiness).toBeNull();
      },
    );

    it.each([
      ["a week", MARCH],
      ["a day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "names the empty notice for %s holding only an event that ends at the midnight it opens on",
      async (_, link) => {
        serveCalendarApi({ events: [ENDS_AT_MIDNIGHT] });

        const data = await loadCalendar(client, link);

        // The one event starts the day before the week, so the dataset ends outside it: a range notice.
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toMatchObject({ kind: "range" });
      },
    );

    it.each([
      ["a week", MARCH],
      ["a day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "names the filter for %s when it hides an event ending later than one at the midnight it opens on",
      async (_, link) => {
        serveCalendarApi({ events: [ENDS_AT_MIDNIGHT, STARTS_ON_FIRST] });

        // Neither fixture holds an attribute, so the filter hides both.
        const data = await loadCalendar(client, {
          ...link,
          filtering: {
            rules: [
              filterRule("body", "IS", ["body-venus"]),
              ...link.filtering.rules,
            ],
          },
        });

        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      },
    );

    it.each([
      ["a week", MARCH],
      ["a day", { ...MARCH, layout: "calendar-day" }],
    ] as const)(
      "draws no empty notice for %s holding only an event that starts on its first day",
      async (_, link) => {
        serveCalendarApi({ events: [STARTS_ON_FIRST] });

        const data = await loadCalendar(client, link);

        expect(data.events.map((event) => event.id)).toStrictEqual([
          "event-starts-on-first",
        ]);
        expect(data.emptiness).toBeNull();
      },
    );
  });
});
