import { afterEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import {
  forgetCachedReads,
  serveCalendarApi,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  CACHED_READS,
  CALENDAR_EVENTS_CACHE,
  OPEN_END,
  OPEN_START,
  PENDING_CALENDAR_BATCH,
} from "../../../../../../../calendar-frame/events-api.constants";
import {
  flushPendingBatch,
  readCalendarEvents,
} from "../../../../../../../calendar-frame/events-api.utilities";

import { toCalendarEventsInput } from "./calendar-events-api.utilities";

import type { CalendarEventsResultFieldsFragment } from "../../../../../../../../graphql/generated/operations";

const PAGE_INFO = { count: 1, limit: 10, page: 1 };

describe("calendar events api", () => {
  afterEach(() => {
    CALENDAR_EVENTS_CACHE.clear();
    PENDING_CALENDAR_BATCH.current = undefined;
    vi.unstubAllEnvs();
  });

  describe(toCalendarEventsInput, () => {
    it("maps filtering from days and nested filter rules, stripping tag prefixes and normalizing period ids", () => {
      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          filter: {
            combinator: "AND",
            groups: [
              {
                combinator: "OR",
                rules: [
                  {
                    filterOperator: "IS_ANY_OF",
                    negated: true,
                    path: ["tag:body"],
                    values: ["tag:body_planet_mars"],
                  },
                  {
                    filterOperator: "IS_ANY_OF",
                    path: ["end-month"],
                    values: ["end-month_2026_03"],
                  },
                ],
              },
            ],
            rules: [
              {
                filterOperator: "BETWEEN",
                path: ["date"],
                values: ["2026-01-01", "2026-01-31"],
              },
              {
                filterOperator: "GT",
                path: ["duration-minutes"],
                values: ["60"],
              },
              {
                filterOperator: "CONTAINS",
                path: ["text"],
                values: ["ingress"],
              },
              {
                filterOperator: "IS_ANY_OF",
                path: ["during-day"],
                values: ["during-day_2026_03_20"],
              },
            ],
          },
        }),
      ).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            field: "duration-minutes",
            operator: "GT",
            values: ["60"],
          },
          {
            field: "text",
            operator: "CONTAINS",
            values: ["ingress"],
          },
          {
            field: "during_day",
            operator: "IS_ANY_OF",
            values: ["during_day_2026_03_20"],
          },
          {
            combinator: "OR",
            items: [
              {
                field: "body",
                negated: true,
                operator: "IS_ANY_OF",
                values: ["body_planet_mars"],
              },
              {
                field: "end_month",
                operator: "IS_ANY_OF",
                values: ["end_month_2026_03"],
              },
            ],
          },
        ],
      });

      expect(
        toCalendarEventsInput({
          filter: {
            combinator: "OR",
            rules: [
              {
                filterOperator: "CONTAINS",
                path: ["text"],
                values: ["tag:mars", "end-month"],
              },
              {
                filterOperator: "GT",
                path: ["duration-minutes"],
                values: ["tag:60"],
              },
            ],
          },
        }),
      ).toStrictEqual({
        filtering: [
          {
            combinator: "OR",
            items: [
              {
                field: "text",
                operator: "CONTAINS",
                values: ["tag:mars", "end-month"],
              },
              {
                field: "duration-minutes",
                operator: "GT",
                values: ["tag:60"],
              },
            ],
          },
        ],
      });

      expect(toCalendarEventsInput({})).toStrictEqual({});
    });

    it("preserves identical bounds on BETWEEN / NOT_BETWEEN rules and uses rule.path[0] for multi-segment paths", () => {
      expect(
        toCalendarEventsInput({
          filter: {
            combinator: "AND",
            rules: [
              {
                filterOperator: "BETWEEN",
                path: ["hour"],
                values: ["12", "12"],
              },
              {
                filterOperator: "NOT_BETWEEN",
                path: ["duration-minutes"],
                values: ["0", "0"],
              },
              {
                filterOperator: "BETWEEN",
                path: ["date"],
                values: ["2026-03-04", "2026-03-04"],
              },
              {
                filterOperator: "IS_ANY_OF",
                path: ["tag:body", "nested", "segment"],
                values: ["tag:body_planet_mars"],
              },
            ],
          },
        }),
      ).toStrictEqual({
        filtering: [
          {
            field: "hour",
            operator: "BETWEEN",
            values: ["12", "12"],
          },
          {
            field: "duration-minutes",
            operator: "NOT_BETWEEN",
            values: ["0", "0"],
          },
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-04", "2026-03-04"],
          },
          {
            field: "body",
            operator: "IS_ANY_OF",
            values: ["body_planet_mars"],
          },
        ],
      });
    });

    it("maps grouping levels into string arrays with stripped prefixes and normalized period ids", () => {
      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          grouping: {
            levels: [
              { field: "tag:body" },
              { field: "tag:aspect", parent: "tag:aspect_simple" },
              {
                field: "tag:*",
                tags: ["tag:body_planet_mars", "body_luminary_sun"],
              },
              { field: "end-month" },
              { field: "during-day" },
            ],
          },
        }).grouping,
      ).toStrictEqual([
        ["body"],
        ["aspect_simple"],
        ["body_planet_mars", "body_luminary_sun"],
        ["end_month"],
        ["during_day"],
      ]);
    });

    it("maps sorting levels, stripping tag prefixes and mapping reserved metric slugs without leaking stale fields", () => {
      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          sort: [
            {
              metric: "duration",
              sortDirection: "ASC",
              sortKey: "ORDER",
              tag: "tag:body",
            },
            {
              metric: "duration",
              sortDirection: "DESC",
              sortKey: "TAG",
              tag: "tag:body",
            },
            { sortDirection: "DESC", sortKey: "COUNT", tag: "tag:body" },
            {
              metric: "duration",
              sortDirection: "ASC",
              sortKey: "METRIC",
              tag: "tag:body",
            },
            {
              metric: "duration",
              sortDirection: "ASC",
              sortKey: "NAME",
              tag: "tag:body",
            },
          ],
        }).sorting,
      ).toStrictEqual([
        { sortDirection: "ASC", sortKey: "TAG" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "body" },
        { metric: "count", sortDirection: "DESC", sortKey: "METRIC" },
        { metric: "duration", sortDirection: "ASC", sortKey: "METRIC" },
        { metric: "name", sortDirection: "ASC", sortKey: "METRIC" },
      ]);

      expect(
        toCalendarEventsInput({
          filter: {
            combinator: "AND",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: ["*"],
                values: null,
              },
            ],
          },
          sort: [{ sortKey: "ORDER" }],
        }),
      ).toStrictEqual({
        filtering: [{ operator: "IS_ANY_OF" }],
        sorting: [{ sortKey: "TAG" }],
      });
    });

    it("maps selection columns, stripped tags, and metric slugs", () => {
      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          metrics: ["events", "duration"],
          select: {
            columns: ["name", "start", "group", "duration"],
            tags: ["tag:body", "aspect_simple"],
          },
        }).selection,
      ).toStrictEqual([
        { column: "name" },
        { column: "start" },
        { column: "duration" },
        { tag: "body" },
        { tag: "aspect_simple" },
        { metric: "events" },
        { metric: "duration" },
      ]);

      expect(
        toCalendarEventsInput({
          extras: {
            columns: ["name", "group", "number", "tag:body", "sign", "body"],
            metrics: ["events"],
          },
          select: {
            tags: ["tag:body", "aspect_simple"],
          },
        }).selection,
      ).toStrictEqual([
        { column: "name" },
        { tag: "body" },
        { tag: "aspect_simple" },
        { tag: "sign" },
        { metric: "events" },
      ]);

      expect(
        toCalendarEventsInput({
          extras: {
            columns: ["name", "start", "group", "tag:body"],
            metrics: ["events"],
          },
          select: {
            columns: [],
            tags: ["aspect_simple"],
          },
        }).selection,
      ).toStrictEqual([
        { column: "name" },
        { column: "start" },
        { tag: "aspect_simple" },
        { tag: "body" },
        { metric: "events" },
      ]);
    });

    it("maps pagination from pagination, page object, or page/pageSize fields", () => {
      expect(
        toCalendarEventsInput({
          pagination: { limit: 15, page: 4 },
        }).pagination,
      ).toStrictEqual({ limit: 15, page: 4 });

      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          page: { limit: 25, page: 2 },
        }).pagination,
      ).toStrictEqual({ limit: 25, page: 2 });

      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          page: 3,
          pageSize: 50,
        }).pagination,
      ).toStrictEqual({ limit: 50, page: 3 });
    });
  });

  describe(readCalendarEvents, () => {
    it("returns empty array without sending an HTTP request when calls is empty", async () => {
      expect.hasAssertions();

      const stub = stubFetch(Response.json({ data: {} }));

      await expect(readCalendarEvents([])).resolves.toStrictEqual([]);
      expect(stub).not.toHaveBeenCalled();
    });

    it("sends three calls in one aliased HTTP request, answers in call order, and caches by input", async () => {
      expect.hasAssertions();

      const makeResult = (
        label: string,
        totalCount: number,
      ): CalendarEventsResultFieldsFragment => ({
        eventPage: null,
        groupPage: {
          nodes: [{ key: label.toLowerCase(), label, values: [] }],
          pageInfo: PAGE_INFO,
          totalCount,
        },
        timezone: "America/New_York",
        values: [{ metric: "events", previous: null, value: totalCount }],
      });
      const stub = stubFetch(
        Response.json({
          data: {
            c0: makeResult("First", 1),
            c1: makeResult("Second", 2),
            c2: {
              eventPage: {
                nodes: [
                  {
                    durationMinutes: 60,
                    end: "2026-03-04T16:20:00.000Z",
                    groups: [],
                    id: "e-third",
                    name: "Third Event",
                    note: "Details",
                    start: "2026-03-04T15:20:00.000Z",
                    startLocalDay: "2026-03-04",
                    startLocalHour: 10,
                    tags: [],
                    timezone: "America/New_York",
                  },
                ],
                pageInfo: PAGE_INFO,
                totalCount: 1,
              },
              groupPage: null,
              timezone: "America/New_York",
              values: [],
            },
          },
        }),
      );

      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const calls = [
        { grouping: [["body"]], pagination: { limit: 10, page: 1 } },
        { grouping: [["aspect"]], pagination: { limit: 10, page: 1 } },
        { pagination: { limit: 10, page: 1 } },
      ];
      const firstRead = await readCalendarEvents(calls);

      expect(stub).toHaveBeenCalledTimes(1);

      const [firstCall, secondCall] = calls;

      if (firstCall === undefined || secondCall === undefined) {
        throw new Error("Expected calls");
      }

      const [, init] = stub.mock.calls[0] ?? [];
      const bodyText = typeof init?.body === "string" ? init.body : "";
      const body = JSON.parse(bodyText) as {
        query: string;
        variables: Record<string, unknown>;
      };

      expect(body.query).toContain("c0: calendarEvents");
      expect(body.query).toContain("c1: calendarEvents");
      expect(body.query).toContain("c2: calendarEvents");
      expect(firstRead[0]?.groupPage?.nodes[0]?.label).toBe("First");
      expect(firstRead[1]?.groupPage?.nodes[0]?.label).toBe("Second");
      expect(firstRead[2]?.eventPage?.events[0]?.start).toStrictEqual(
        new Date("2026-03-04T15:20:00.000Z"),
      );
      expect(firstRead[2]?.eventPage?.page).toStrictEqual({
        count: 1,
        limit: 10,
        page: 1,
        total: 1,
      });

      const cachedRead = await readCalendarEvents([secondCall, firstCall]);

      expect(stub).toHaveBeenCalledTimes(1);
      expect(cachedRead[0]?.groupPage?.nodes[0]?.label).toBe("Second");
      expect(cachedRead[1]?.groupPage?.nodes[0]?.label).toBe("First");
    });

    it("deduplicates identical calls inside one batch and evicts oldest cache entries past limit", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        Response.json({
          data: {
            c0: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [{ metric: "events", previous: null, value: 5 }],
            },
          },
        }),
      );

      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const duplicate = { pagination: { limit: 1, page: 1 } };
      const results = await readCalendarEvents([duplicate, duplicate]);

      expect(stub).toHaveBeenCalledTimes(1);
      expect(results).toHaveLength(2);
      expect(results[0]).toStrictEqual(results[1]);

      for (let index = 2; index <= CACHED_READS + 2; index += 1) {
        CALENDAR_EVENTS_CACHE.set(
          `extra-${String(index)}`,
          Promise.resolve({
            eventPage: null,
            groupPage: null,
            timezone: "UTC",
            values: [],
          }),
        );
      }

      stubFetch(
        Response.json({
          data: {
            c0: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [],
            },
          },
        }),
      );

      await readCalendarEvents([{ pagination: { limit: 2, page: 99 } }]);

      expect(CALENDAR_EVENTS_CACHE.size).toBe(CACHED_READS);
    });

    it("evicts failed entries from cache so retries ask the API again", async () => {
      expect.hasAssertions();

      stubFetch(Response.json({ errors: [{ message: "boom" }] }));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = { pagination: { limit: 5, page: 1 } };

      await expect(readCalendarEvents([call])).rejects.toThrow("boom");
      expect(CALENDAR_EVENTS_CACHE.size).toBe(0);
    });

    it("rejects null alias results with a validation error instead of TypeError", async () => {
      expect.hasAssertions();

      stubFetch(Response.json({ data: { c0: null } }));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = { pagination: { limit: 5, page: 1 } };
      let caught: unknown;

      try {
        await readCalendarEvents([call]);
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(Error);
      expect(caught).not.toBeInstanceOf(TypeError);
      expect(CALENDAR_EVENTS_CACHE.size).toBe(0);
    });

    it("supports bare no-argument calls, prunes empty nested filter groups, and rejects missing aliases", async () => {
      expect.hasAssertions();

      expect(
        toCalendarEventsInput({
          filter: {
            combinator: "AND",
            groups: [{ combinator: "OR", rules: [] }],
            rules: [],
          },
        }),
      ).toStrictEqual({});

      stubFetch(
        Response.json({
          data: {
            c0: {
              eventPage: {
                nodes: [
                  {
                    durationMinutes: null,
                    end: "2026-03-04T16:20:00.000Z",
                    groups: [],
                    id: "e-bare",
                    name: null,
                    note: "",
                    start: "2026-03-04T15:20:00.000Z",
                    startLocalDay: "2026-03-04",
                    startLocalHour: 10,
                    tags: [],
                    timezone: "UTC",
                  },
                  {
                    durationMinutes: null,
                    end: null,
                    groups: [],
                    id: "e-open",
                    name: "Open",
                    note: "",
                    start: null,
                    startLocalDay: null,
                    startLocalHour: null,
                    tags: [],
                    timezone: "UTC",
                  },
                ],
                pageInfo: PAGE_INFO,
                totalCount: 2,
              },
              groupPage: null,
              timezone: "UTC",
              values: [],
            },
          },
        }),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const [bare] = await readCalendarEvents([{}]);

      expect(bare?.eventPage?.events[0]).toMatchObject({
        durationMinutes: 0,
        name: "",
      });
      expect(bare?.eventPage?.events[1]).toStrictEqual({
        color: null,
        durationMinutes: Infinity,
        end: OPEN_END,
        id: "e-open",
        name: "Open",
        note: "",
        start: OPEN_START,
        startLocalDay: null,
        startLocalHour: null,
        tags: [],
        timezone: "UTC",
      });

      CALENDAR_EVENTS_CACHE.clear();
      stubFetch(Response.json({ data: {} }));

      await expect(
        readCalendarEvents([{ pagination: { limit: 1, page: 1 } }]),
      ).rejects.toThrow("Missing calendarEvents result for c0");
    });

    it("cancels an un-flushed pending batch cleanly when forgetCachedReads runs", async () => {
      expect.hasAssertions();

      const api = serveCalendarApi();
      const pending = readCalendarEvents([
        { pagination: { limit: 1, page: 1 } },
      ]);

      expect(PENDING_CALENDAR_BATCH.current).toBeDefined();

      forgetCachedReads();

      expect(PENDING_CALENDAR_BATCH.current).toBeUndefined();
      expect(CALENDAR_EVENTS_CACHE.size).toBe(0);

      await expect(pending).rejects.toThrow(
        "Missing calendarEvents result for c0",
      );
      expect(api.requests.calendarEventsBatches).toBe(0);

      const [afterReset] = await readCalendarEvents([
        { pagination: { limit: 1, page: 1 } },
      ]);

      expect(api.requests.calendarEventsBatches).toBe(1);
      expect(afterReset?.eventPage?.events.length).toBeGreaterThan(0);
    });

    it("keeps in-flight entries of a >24-call batch cached when followed by a 1-call cache hit in the same tick", async () => {
      expect.hasAssertions();

      const fullBatch = Array.from(
        { length: CACHED_READS + 1 },
        (_, index) => ({ pagination: { limit: 1, page: index + 1 } }),
      );
      const data = Object.fromEntries(
        fullBatch.map((_, index) => [
          `c${String(index)}`,
          {
            eventPage: null,
            groupPage: null,
            timezone: "UTC",
            values: [{ metric: "events", previous: null, value: index }],
          },
        ]),
      );

      stubFetch(Response.json({ data }));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const batchPromise = readCalendarEvents(fullBatch);
      const [firstCall] = fullBatch;

      if (firstCall === undefined) {
        throw new Error("Expected first call");
      }

      const hitPromise = readCalendarEvents([firstCall]);

      expect(CALENDAR_EVENTS_CACHE.size).toBe(CACHED_READS + 1);

      const [batchResults, hitResults] = await Promise.all([
        batchPromise,
        hitPromise,
      ]);

      expect(batchResults).toHaveLength(CACHED_READS + 1);
      expect(hitResults[0]).toStrictEqual(batchResults[0]);
    });

    it("rejects the whole batch and evicts every entry from cache when GraphQL returns errors", async () => {
      expect.hasAssertions();

      stubFetch(
        Response.json({
          data: null,
          errors: [{ message: "c1 failed" }],
        }),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const first = readCalendarEvents([{ pagination: { limit: 1, page: 1 } }]);
      const second = readCalendarEvents([
        { grouping: [["body"]], pagination: { limit: 1, page: 1 } },
      ]);

      await expect(first).rejects.toThrow("c1 failed");
      await expect(second).rejects.toThrow("c1 failed");
      expect(CALENDAR_EVENTS_CACHE.size).toBe(0);
    });
  });

  describe(flushPendingBatch, () => {
    it("returns an empty map when no batch is queued", async () => {
      await expect(flushPendingBatch()).resolves.toStrictEqual({});
    });

    it("sends an argument-less query with no variable declarations and coalesces concurrent calls", async () => {
      const api = serveCalendarApi();
      const [plain] = await readCalendarEvents([{}]);

      expect(plain?.eventPage?.events.length).toBeGreaterThan(0);

      const [first, second] = await Promise.all([
        readCalendarEvents([
          {
            filtering: [
              {
                field: "date",
                operator: "BETWEEN",
                values: ["2026-03-01", "2026-03-31"],
              },
            ],
            selection: [{ metric: "events" }],
          },
        ]),
        readCalendarEvents([
          {
            filtering: [
              {
                field: "date",
                operator: "BETWEEN",
                values: ["2026-03-01", "2026-03-31"],
              },
            ],
            grouping: [["body"]],
            selection: [{ metric: "events" }],
          },
        ]),
      ]);

      expect(api.requests.calendarEventsBatches).toBe(2);
      expect(first[0]?.values[0]?.value).toBe(4);
      expect(second[0]?.groupPage?.nodes.length).toBeGreaterThan(0);
    });
  });
});
