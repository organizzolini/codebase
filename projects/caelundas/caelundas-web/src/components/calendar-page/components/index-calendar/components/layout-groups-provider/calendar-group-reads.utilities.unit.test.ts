import { delay, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { extractCalendarEventsCalls } from "../../../../../../../testing/calendar/calendar-api/calendar-events-api";

import { readGroupTree } from "./calendar-group-reads.utilities";
import {
  findMissing,
  toGroupLevelsQuery,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";
import type { GroupLevelsQuery } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

/**
 * An event at noon, New York time, on a day of 2026.
 */
function onDay(day: string, name: string): FixtureEvent {
  return {
    end: `${day}T17:00:00.000Z`,
    id: `event-${name}`,
    name,
    note: "",
    start: `${day}T17:00:00.000Z`,
    tagIds: [],
    timezone: "America/New_York",
  };
}

/**
 * A query over the days given, grouped by the fields given, with pages of the size given.
 */
function toQuery(
  fields: readonly string[],
  options: Readonly<{ page?: number; pageSize?: number }> = {},
): GroupLevelsQuery {
  return toGroupLevelsQuery({
    days: ["2026-03-01", "2026-05-31"],
    extras: undefined,
    grouping: fields.map((field) => ({ field })),
    page: options.page,
    pageSize: options.pageSize ?? 100,
    select: undefined,
    sort: undefined,
  });
}

// March holds five days, the fifth with five events; April and May hold one each.
const MARCH_DAYS = ["01", "02", "03", "04", "05"].map((day) =>
  onDay(`2026-03-${day}`, `march-${day}`),
);
const FIFTH_DAY = ["a", "b", "c", "d"].map((name) =>
  onDay("2026-03-05", `march-05-${name}`),
);
const SEVERAL_MONTHS = [
  ...MARCH_DAYS,
  ...FIFTH_DAY,
  onDay("2026-04-10", "april"),
  onDay("2026-05-10", "spring"),
];
const MARCH_2026 = "/0:month_2026_03";
const FIFTH = "/0:month_2026_03/1:day_2026_03_05";

describe(readGroupTree, () => {
  it("sends one calendarEvents request of three calls for a link with two open groups, one nested", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const open = [MARCH_2026, FIFTH];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: false,
      open,
    });

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(3);
    expect([...tree.store.levels.keys()].toSorted()).toStrictEqual([
      "",
      MARCH_2026,
    ]);
    expect(tree.store.levels.get(MARCH_2026)?.nodes).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(5);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("sends one calendarEvents request for the top level, at the query's page, when nothing is open", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const query = toQuery(["month", "day"], { page: 2, pageSize: 2 });
    const tree = await readGroupTree(query, { isEveryPage: false, open: [] });

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(1);
    expect(api.requests.calendarEvents[0]).toMatchObject({
      grouping: [["month"], ["day"]],
      pagination: { limit: 2, page: 2 },
    });
    expect(tree.query).toBe(query);
    expect(tree.store.key).toBe(JSON.stringify(query));
    expect(tree.store.levels.get("")?.page).toMatchObject({
      count: 2,
      page: 2,
      total: 3,
    });
  });

  it("batches every open parent and leaf into one request, whatever their depth", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await readGroupTree(toQuery(["year", "month", "day"]), {
      isEveryPage: false,
      open: [
        "/0:year_2026",
        "/0:year_2026/1:month_2026_03",
        "/0:year_2026/1:month_2026_03/2:day_2026_03_05",
      ],
    });

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(4);
  });

  it("batches all open leaf groups into one request without serial round-trips", async () => {
    const days = Array.from({ length: 8 }, (_, index) =>
      onDay(`2026-03-0${String(index + 1)}`, `day-${String(index + 1)}`),
    );
    const api = serveCalendarApi({ events: days });
    const open = days.map(
      ({ start }) => `/0:day_${start.slice(0, 10).replaceAll("-", "_")}`,
    );
    const tree = await readGroupTree(toQuery(["day"]), {
      isEveryPage: false,
      open,
    });

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(9);
    expect(tree.store.events.size).toBe(8);
  });

  it("reads only first pages without isEveryPage", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const tree = await readGroupTree(
      toQuery(["month", "day"], { pageSize: 2 }),
      {
        isEveryPage: false,
        open: [MARCH_2026, FIFTH],
      },
    );

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(3);
    expect(tree.store.levels.get("")?.nodes).toHaveLength(2);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(2);
  });

  it("reads the top level, each open level and each open group's events to the last page, batching each wave", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const tree = await readGroupTree(
      toQuery(["month", "day"], { pageSize: 2 }),
      {
        isEveryPage: true,
        open: [MARCH_2026, FIFTH],
      },
    );

    expect(api.requests.calendarEventsBatches).toBe(3);
    expect(tree.store.levels.get("")?.nodes).toHaveLength(3);
    expect(tree.store.levels.get(MARCH_2026)?.nodes).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.page.page).toBe(3);
  });

  it("starts the top level at the query's page and reads on to the last", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await readGroupTree(toQuery(["month"], { page: 2, pageSize: 1 }), {
      isEveryPage: true,
      open: [],
    });

    expect(
      api.requests.calendarEvents.map((call) => call.pagination?.page),
    ).toStrictEqual([2, 3]);
  });

  it("leaves an open id the answers hold nothing for with an empty level or no events, and reads nothing twice", async () => {
    serveGraphqlApi(
      caelundasApi.operation(({ query, variables }) => {
        const calls = extractCalendarEventsCalls(query, variables);
        const data: Record<string, unknown> = {};

        for (const call of calls) {
          const isGrouped =
            Array.isArray(call.variables.grouping) &&
            call.variables.grouping.length > 0;

          data[call.alias] = isGrouped
            ? {
                eventPage: null,
                groupPage: {
                  nodes: [],
                  pageInfo: { count: 1, limit: 100, page: 1 },
                  totalCount: 0,
                },
                timezone: "UTC",
                values: [],
              }
            : {
                eventPage: {
                  nodes: [],
                  pageInfo: { count: 1, limit: 100, page: 1 },
                  totalCount: 0,
                },
                groupPage: null,
                timezone: "UTC",
                values: [],
              };
        }

        return HttpResponse.json({ data });
      }),
    );

    const open = [MARCH_2026, "/0:month_2026_03/1:day_2026_03_09"];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: true,
      open,
    });

    expect(tree.store.levels.get(MARCH_2026)?.nodes).toStrictEqual([]);
    expect(tree.store.levels.get("")?.page.total).toBe(0);
    expect(
      tree.store.events.get("/0:month_2026_03/1:day_2026_03_09")?.events,
    ).toStrictEqual([]);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("asks for an open id the mock API's answers lack once", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const open = ["/0:month_2026_03/1:day_2026_03_09", "/0:month_2026_09"];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: false,
      open,
    });

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(3);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("takes each later page from the page it asked for, not the page the answer names, so a wrong echo cannot loop", async () => {
    const pagesAsked: number[] = [];

    serveGraphqlApi(
      caelundasApi.operation(({ query, variables }) => {
        const calls = extractCalendarEventsCalls(query, variables);
        const data: Record<string, unknown> = {};

        for (const call of calls) {
          pagesAsked.push(call.variables.pagination?.page ?? 1);
          data[call.alias] = {
            eventPage: null,
            groupPage: {
              nodes: [],
              pageInfo: { count: 3, limit: 100, page: 1 },
              totalCount: 0,
            },
            timezone: "UTC",
            values: [],
          };
        }

        return HttpResponse.json({ data });
      }),
    );

    await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: true,
      open: [],
    });

    expect(pagesAsked).toStrictEqual([1, 2, 3]);
  });

  it("fails when a read fails", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    api.fail("The groups are down");

    await expect(
      readGroupTree(toQuery(["month", "day"]), {
        isEveryPage: false,
        open: [FIFTH],
      }),
    ).rejects.toThrow("The groups are down");
  });

  it("sends no further wave request once aborted, and rejects", async () => {
    const api = serveCalendarApi({
      events: SEVERAL_MONTHS,
      groupPagesDelay: 50,
    });
    const controller = new AbortController();
    const reading = readGroupTree(toQuery(["month"], { pageSize: 1 }), {
      isEveryPage: true,
      open: [],
      signal: controller.signal,
    });

    await vi.waitFor(() => {
      expect(api.requests.calendarEventsBatches).toBe(1);
    });
    controller.abort();

    await expect(reading).rejects.toMatchObject({ name: "AbortError" });

    // Let any loop that did not stop read on.
    await delay(200);

    expect(api.requests.calendarEventsBatches).toBe(1);
  });

  it("sends no further event wave once aborted, and rejects", async () => {
    const api = serveCalendarApi({
      eventPagesDelay: 50,
      events: SEVERAL_MONTHS,
    });
    const controller = new AbortController();
    const reading = readGroupTree(toQuery(["month", "day"], { pageSize: 2 }), {
      isEveryPage: true,
      open: [MARCH_2026, FIFTH],
      signal: controller.signal,
    });

    await vi.waitFor(() => {
      expect(api.requests.calendarEventsBatches).toBe(1);
    });
    controller.abort();

    await expect(reading).rejects.toMatchObject({ name: "AbortError" });

    await delay(200);

    expect(api.requests.calendarEventsBatches).toBe(1);
  });

  it("sends nothing when it is aborted before it begins", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await expect(
      readGroupTree(toQuery(["month"]), {
        isEveryPage: true,
        open: [],
        signal: AbortSignal.abort(),
      }),
    ).rejects.toMatchObject({ name: "AbortError" });

    expect(api.requests.calendarEventsBatches).toBe(0);
  });

  it("fills empty levels and events when answers return null pages, using default page and pageSize", async () => {
    serveGraphqlApi(
      caelundasApi.operation(({ query, variables }) => {
        const calls = extractCalendarEventsCalls(query, variables);
        const data: Record<string, unknown> = {};

        for (const call of calls) {
          data[call.alias] = {
            eventPage: null,
            groupPage: null,
            timezone: "UTC",
            values: [],
          };
        }

        return HttpResponse.json({ data });
      }),
    );

    const open = [MARCH_2026, FIFTH];
    const tree = await readGroupTree(
      {
        days: ["2026-03-01", "2026-05-31"],
        grouping: { levels: [{ field: "month" }, { field: "day" }] },
      },
      { isEveryPage: false, open },
    );

    expect(tree.store.levels.get("")?.nodes).toStrictEqual([]);
    expect(tree.store.levels.get(MARCH_2026)?.nodes).toStrictEqual([]);
    expect(tree.store.events.get(FIFTH)?.events).toStrictEqual([]);
  });

  it("scopes default tag:* opening to the opened root and reads leaf tags directly as events", async () => {
    const api = serveCalendarApi();
    const query = toGroupLevelsQuery({
      days: ["2026-03-01", "2026-03-31"],
      extras: undefined,
      groupableParents: [
        "aspect",
        "aspect_simple",
        "aspect_simple_major",
        "element",
        "planetary",
        "planetary_direction",
      ],
      grouping: [
        { field: "tag:*", tags: ["aspect", "planetary", "element"] },
        {
          depth: 1,
          field: "tag:*",
          tags: ["aspect_simple", "planetary_direction", "element_fire"],
        },
        {
          depth: 2,
          field: "tag:*",
          tags: ["aspect_simple_major", "planetary_direction_retrograde"],
        },
      ],
      pageSize: 100,
      select: undefined,
      sort: undefined,
    });
    const tree = await readGroupTree(query, {
      isEveryPage: false,
      open: ["/0:aspect", "/0:element", "/0:element/1:element_fire"],
    });

    const aspectCall = api.requests.calendarEvents.find(
      (call) =>
        Array.isArray(call.filtering) &&
        call.filtering.some((rule) => rule.values?.includes("aspect")),
    );

    expect(aspectCall?.grouping).toStrictEqual([["aspect"]]);
    expect(
      tree.store.levels.get("/0:aspect")?.nodes.map((node) => node.key),
    ).toStrictEqual(["aspect_simple"]);
    expect(
      tree.store.levels
        .get("/0:element")
        ?.nodes.map((node) => [node.key, node.hasChildren]),
    ).toStrictEqual([["element_fire", false]]);
    expect(
      tree.store.events.get("/0:element/1:element_fire")?.events.length,
    ).toBeGreaterThan(0);
  });
});
