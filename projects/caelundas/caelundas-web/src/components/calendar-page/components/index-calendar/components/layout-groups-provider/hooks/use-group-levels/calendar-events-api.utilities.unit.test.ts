import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../../../testing/api/query-client";
import {
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { readCalendarEvents } from "../../../../../../../calendar-frame/events-api.utilities";

import { toCalendarEventsInput } from "./calendar-events-api.utilities";

import type { CalendarEventsResultFieldsFragment } from "../../../../../../../../graphql/generated/operations";

const PAGE_INFO = { count: 1, page: 1, size: 10 };

const client = createTestQueryClient();

/** The reads the client holds an answer for. */
function listKeptReads(): unknown[] {
  return client
    .getQueryCache()
    .findAll()
    .filter((query) => query.state.data !== undefined);
}

describe("calendar events api", () => {
  beforeEach(() => {
    client.clear();
  });

  afterEach(() => {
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
        { field: "group", order: "ASCENDING" },
        { field: "body", order: "DESCENDING" },
        { field: "count", order: "DESCENDING" },
        { field: "duration", order: "ASCENDING" },
        { field: "name", order: "ASCENDING" },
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
        sorting: [{ field: "group", order: "ASCENDING" }],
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
        "name",
        "start",
        "duration",
        "body",
        "aspect_simple",
        "events",
        "total-duration",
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
      ).toStrictEqual(["name", "body", "aspect_simple", "sign", "events"]);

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
      ).toStrictEqual(["name", "start", "aspect_simple", "body", "events"]);
    });

    it("maps pagination from pagination, page object, or page/pageSize fields", () => {
      expect(
        toCalendarEventsInput({
          pagination: { limit: 15, page: 4 },
        }).pagination,
      ).toStrictEqual({ page: 4, size: 15 });

      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          page: { limit: 25, page: 2 },
        }).pagination,
      ).toStrictEqual({ page: 2, size: 25 });

      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          page: 3,
          pageSize: 50,
        }).pagination,
      ).toStrictEqual({ page: 3, size: 50 });
    });
  });

  describe(readCalendarEvents, () => {
    it("returns empty array without sending an HTTP request when calls is empty", async () => {
      expect.hasAssertions();

      const stub = stubFetch(Response.json({ data: {} }));

      await expect(readCalendarEvents(client, [])).resolves.toStrictEqual([]);
      expect(stub).not.toHaveBeenCalled();
    });

    it("sends each call as a request of its own, answers in call order, and caches by input", async () => {
      expect.hasAssertions();

      const makeResult = (
        label: string,
        totalCount: number,
      ): CalendarEventsResultFieldsFragment => ({
        eventPage: null,
        groupPage: {
          nodes: [
            { levels: [{ key: label.toLowerCase(), label }], values: [] },
          ],
          pageInfo: PAGE_INFO,
          totalCount,
        },
        timezone: "America/New_York",
      });
      const stub = stubFetch(
        toReadResponse(makeResult("First", 1)),
        toReadResponse(makeResult("Second", 2)),
        toReadResponse({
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
        }),
      );

      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const calls = [
        { grouping: [["body"]], pagination: { page: 1, size: 10 } },
        { grouping: [["aspect"]], pagination: { page: 1, size: 10 } },
        { pagination: { page: 1, size: 10 } },
      ];
      const firstRead = await readCalendarEvents(client, calls);

      expect(stub).toHaveBeenCalledTimes(3);

      const [firstCall, secondCall] = calls;

      if (firstCall === undefined || secondCall === undefined) {
        throw new Error("Expected calls");
      }

      for (const [at, [, init]] of stub.mock.calls.entries()) {
        const bodyText = typeof init?.body === "string" ? init.body : "";
        const body = JSON.parse(bodyText) as {
          query: string;
          variables: Record<string, unknown>;
        };

        expect(body.query.match(/calendarEvents\(/gu)).toHaveLength(1);
        expect(body.variables).toStrictEqual(calls[at]);
      }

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

      const cachedRead = await readCalendarEvents(client, [
        secondCall,
        firstCall,
      ]);

      expect(stub).toHaveBeenCalledTimes(3);
      expect(cachedRead[0]?.groupPage?.nodes[0]?.label).toBe("Second");
      expect(cachedRead[1]?.groupPage?.nodes[0]?.label).toBe("First");
    });

    it("deduplicates identical calls in flight", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        toReadResponse({
          eventPage: null,
          groupPage: null,
          timezone: "UTC",
          values: [{ metric: "events", previous: null, value: 5 }],
        }),
      );

      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const duplicate = { pagination: { page: 1, size: 1 } };
      const results = await readCalendarEvents(client, [duplicate, duplicate]);

      expect(stub).toHaveBeenCalledTimes(1);
      expect(results).toHaveLength(2);
      expect(results[0]).toStrictEqual(results[1]);
    });

    it("keeps no failed read, so retries ask the API again", async () => {
      expect.hasAssertions();

      stubFetch(Response.json({ errors: [{ message: "boom" }] }));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = { pagination: { page: 1, size: 5 } };

      await expect(readCalendarEvents(client, [call])).rejects.toThrow("boom");
      expect(listKeptReads()).toStrictEqual([]);
    });

    it("rejects a null result with a validation error instead of TypeError", async () => {
      expect.hasAssertions();

      stubFetch(toReadResponse(null));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = { pagination: { page: 1, size: 5 } };
      let caught: unknown;

      try {
        await readCalendarEvents(client, [call]);
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(Error);
      expect(caught).not.toBeInstanceOf(TypeError);
      expect(listKeptReads()).toStrictEqual([]);
    });

    it("supports bare no-argument calls, prunes empty nested filter groups, and rejects a missing result", async () => {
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
        toReadResponse({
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
        }),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const [bare] = await readCalendarEvents(client, [{}]);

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

      client.clear();
      stubFetch(Response.json({ data: {} }));

      await expect(
        readCalendarEvents(client, [{ pagination: { page: 1, size: 1 } }]),
      ).rejects.toThrow("calendarEvents");
    });

    it("rejects every read and keeps none when GraphQL returns errors", async () => {
      expect.hasAssertions();

      const failure = { data: null, errors: [{ message: "c1 failed" }] };

      stubFetch(Response.json(failure), Response.json(failure));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const first = readCalendarEvents(client, [
        { pagination: { page: 1, size: 1 } },
      ]);
      const second = readCalendarEvents(client, [
        { grouping: [["body"]], pagination: { page: 1, size: 1 } },
      ]);

      await expect(first).rejects.toThrow("c1 failed");
      await expect(second).rejects.toThrow("c1 failed");
      expect(listKeptReads()).toStrictEqual([]);
    });

    it("answers a read with no arguments, and concurrent reads each by its own request", async () => {
      const api = serveCalendarApi();
      const [plain] = await readCalendarEvents(client, [{}]);

      expect(plain?.eventPage?.events.length).toBeGreaterThan(0);

      const [first, second] = await Promise.all([
        readCalendarEvents(client, [
          {
            filtering: [
              {
                field: "date",
                operator: "BETWEEN",
                values: ["2026-03-01", "2026-03-31"],
              },
            ],
            selection: ["events"],
          },
        ]),
        readCalendarEvents(client, [
          {
            filtering: [
              {
                field: "date",
                operator: "BETWEEN",
                values: ["2026-03-01", "2026-03-31"],
              },
            ],
            grouping: [["body"]],
            selection: ["events"],
          },
        ]),
      ]);

      expect(api.requests.calendarEvents).toHaveLength(3);
      expect(first[0]?.values[0]?.value).toBe(4);
      expect(second[0]?.groupPage?.nodes.length).toBeGreaterThan(0);
    });
  });
});
