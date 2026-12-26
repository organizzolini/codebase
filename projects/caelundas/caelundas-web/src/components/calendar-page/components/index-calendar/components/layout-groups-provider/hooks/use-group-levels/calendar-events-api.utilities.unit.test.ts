import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../../../testing/api/query-client";
import {
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  excludingRule,
  filterRule,
} from "../../../../../../../../../testing/event-filters";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { readCalendarEvents } from "../../../../../../../calendar-frame/events-api.utilities";
import { toSpanningFilter } from "../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { FILTER_NODE_LIMIT } from "../../../../../../../query-bar/query-string.constants";

import {
  countSentNodes,
  toCalendarEventsInput,
  toEventFilterInput,
} from "./calendar-events-api.utilities";

import type { CalendarEventsResultFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventsCall } from "../../../../../../../calendar-frame/events-api.types";
import type { QueryFilterNode } from "@codebase/presentation";

const PAGE_INFO = { count: 1, page: 1, size: 10 };

const client = createTestQueryClient();

/** The API's cap on a filter tree's nodes and values. */
const API_FILTER_NODES = 64;

/** One condition node. */
function condition(
  field: string,
  operator:
    | "AT_LEAST"
    | "AT_MOST"
    | "BETWEEN"
    | "CONTAINS"
    | "GREATER_THAN"
    | "IS"
    | "LESS_THAN",
  values: string[],
): QueryFilterNode {
  return { condition: { field, operator, values } };
}

/** A call for a page of events. */
function flat(size: number): CalendarEventsCall {
  return { query: { pagination: { page: 1, size } } };
}

/** A call for a page of one level's groups. */
function grouped(level: string, size: number): CalendarEventsCall {
  return {
    query: {
      grouping: { levels: [level] },
      pagination: { page: 1, size },
    },
  };
}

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
    const page = { page: 1, size: 100 };

    it("writes the days first, then the filter's conditions, as one and tree", () => {
      expect(
        toCalendarEventsInput({
          days: ["2026-03-01", "2026-03-31"],
          filter: toEventFilterInput([
            excludingRule("body", "IS", ["body-mars"]),
            filterRule("duration-minutes", "GT", [60]),
          ]),
        }),
      ).toStrictEqual({
        query: {
          filtering: {
            root: {
              and: [
                condition("date", "BETWEEN", ["2026-03-01", "2026-03-31"]),
                { not: condition("body", "IS", ["body-mars"]) },
                condition("duration", "GREATER_THAN", ["60"]),
              ],
            },
          },
          pagination: page,
        },
      });
      expect(toCalendarEventsInput({})).toStrictEqual({
        query: { pagination: page },
      });
    });

    it("keeps a filter of one condition or group as a child of the and", () => {
      const either = {
        or: [condition("body", "IS", ["body-mars"])],
      };

      expect(
        toCalendarEventsInput({ filter: either }).query.filtering,
      ).toStrictEqual({ root: { and: [either] } });
    });

    it("writes each level once, with the values it keeps as headings", () => {
      expect(
        toCalendarEventsInput({
          grouping: {
            filters: ["body/body-mars", "body/body-sun"],
            levels: ["body", "end-month"],
          },
        }).query.grouping,
      ).toStrictEqual({
        filters: ["body/body-mars", "body/body-sun"],
        levels: ["body", "end-month"],
      });
    });

    it("writes the sort as the API's levels", () => {
      expect(
        toCalendarEventsInput({
          sort: [
            { field: "group", order: "ASCENDING" },
            { field: "body", order: "DESCENDING" },
          ],
        }).query.sorting,
      ).toStrictEqual({
        levels: [
          { field: "group", order: "ASCENDING" },
          { field: "body", order: "DESCENDING" },
        ],
      });
    });

    it("selects columns and attributes, and asks the metrics apart", () => {
      const sent = toCalendarEventsInput({
        metrics: ["events", "duration"],
        select: {
          attributes: ["body", "simple-aspect"],
          columns: ["name", "start", "group", "duration"],
        },
      });

      expect(sent.query.selecting).toStrictEqual({
        attributes: ["name", "start", "duration", "body", "simple-aspect"],
      });
      expect(sent.metrics).toStrictEqual(["events", "total-duration"]);
    });

    it("reads the extras' columns once each, attributes among them", () => {
      expect(
        toCalendarEventsInput({
          extras: {
            columns: ["name", "group", "number", "body", "sign", "body"],
            metrics: ["events"],
          },
          select: { attributes: ["body", "simple-aspect"] },
        }).query.selecting,
      ).toStrictEqual({
        attributes: ["name", "body", "simple-aspect", "sign"],
      });
    });

    it("maps pagination from pagination, page object, or page/pageSize fields", () => {
      expect(
        toCalendarEventsInput({ pagination: { page: 4, size: 15 } }).query
          .pagination,
      ).toStrictEqual({ page: 4, size: 15 });
      expect(
        toCalendarEventsInput({ page: { page: 2, size: 25 } }).query.pagination,
      ).toStrictEqual({ page: 2, size: 25 });
      expect(
        toCalendarEventsInput({ page: 3, pageSize: 50 }).query.pagination,
      ).toStrictEqual({ page: 3, size: 50 });
    });
  });

  describe(toEventFilterInput, () => {
    it("sends the strips' worded comparisons as the API's", () => {
      expect(
        toEventFilterInput([
          filterRule("hour", "EQ", [1]),
          filterRule("hour", "NEQ", [2]),
          filterRule("hour", "GT", [3]),
          filterRule("hour", "GTE", [4]),
          filterRule("hour", "LT", [5]),
          filterRule("hour", "LTE", [6]),
          filterRule("hour", "BETWEEN", [7, 8]),
          filterRule("hour", "NOT_BETWEEN", [22, 23]),
          excludingRule("text", "CONTAINS", ["ingress"]),
        ]),
      ).toStrictEqual({
        and: [
          condition("hour", "IS", ["1"]),
          { not: condition("hour", "IS", ["2"]) },
          condition("hour", "GREATER_THAN", ["3"]),
          condition("hour", "AT_LEAST", ["4"]),
          condition("hour", "LESS_THAN", ["5"]),
          condition("hour", "AT_MOST", ["6"]),
          condition("hour", "BETWEEN", ["7", "8"]),
          { not: condition("hour", "BETWEEN", ["22", "23"]) },
          { not: condition("text", "CONTAINS", ["ingress"]) },
        ],
      });
    });

    it("leaves out the date rule and the unfinished rules", () => {
      expect(
        toEventFilterInput([
          filterRule("date", "BETWEEN", ["2026-03-04", "2026-03-04"]),
          filterRule("body", "IS", []),
          filterRule("hour", "EQ", [0]),
        ]),
      ).toStrictEqual({ and: [condition("hour", "IS", ["0"])] });
    });

    it("writes nothing for no rules to send", () => {
      expect(toEventFilterInput(undefined)).toBeNull();
      expect(toEventFilterInput([])).toBeNull();
    });
  });

  describe(countSentNodes, () => {
    it("counts each node and each value but a range's", () => {
      expect(
        countSentNodes({
          and: [
            condition("body", "IS", ["body-mars", "body-sun"]),
            { not: condition("hour", "BETWEEN", ["1", "2"]) },
          ],
        }),
      ).toBe(6);
    });

    it("leaves room, under the API's cap, for the most the site adds", () => {
      const widest = {
        and: Array.from({ length: FILTER_NODE_LIMIT - 1 }, () =>
          condition("text", "CONTAINS", []),
        ),
      };
      const week = toSpanningFilter(null, [["2026-03-01", "2026-03-07"]]);
      // A week's edges are its seven starts and eight ends.
      const edges = {
        or: [
          condition(
            "day",
            "IS",
            Array.from({ length: 7 }, () => "day"),
          ),
          condition(
            "end-day",
            "IS",
            Array.from({ length: 8 }, () => "day"),
          ),
        ],
      };

      expect(countSentNodes(widest)).toBe(FILTER_NODE_LIMIT);
      expect(countSentNodes(week)).toBeLessThan(countSentNodes(edges));

      const { filtering } = toCalendarEventsInput({
        days: ["2026-03-01", "2026-03-07"],
        filter: { and: [edges, ...widest.and] },
      }).query;

      expect(countSentNodes(filtering?.root ?? widest)).toBeLessThanOrEqual(
        API_FILTER_NODES,
      );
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
                attributes: [],
                durationMinutes: 60,
                end: "2026-03-04T16:20:00.000Z",
                groups: [],
                id: "e-third",
                name: "Third Event",
                note: "Details",
                start: "2026-03-04T15:20:00.000Z",
                startLocalDay: "2026-03-04",
                startLocalHour: 10,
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
        grouped("body", 10),
        grouped("simple-aspect", 10),
        flat(10),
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
        page: 1,
        size: 10,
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

      const duplicate = flat(1);
      const results = await readCalendarEvents(client, [duplicate, duplicate]);

      expect(stub).toHaveBeenCalledTimes(1);
      expect(results).toHaveLength(2);
      expect(results[0]).toStrictEqual(results[1]);
    });

    it("keeps no failed read, so retries ask the API again", async () => {
      expect.hasAssertions();

      stubFetch(Response.json({ errors: [{ message: "boom" }] }));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = flat(5);

      await expect(readCalendarEvents(client, [call])).rejects.toThrow("boom");
      expect(listKeptReads()).toStrictEqual([]);
    });

    it("rejects a null result with a validation error instead of TypeError", async () => {
      expect.hasAssertions();

      stubFetch(toReadResponse(null));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const call = flat(5);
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

    it("supports bare no-argument calls, and rejects a missing result", async () => {
      expect.hasAssertions();

      stubFetch(
        toReadResponse({
          eventPage: {
            nodes: [
              {
                attributes: [],
                durationMinutes: null,
                end: "2026-03-04T16:20:00.000Z",
                groups: [],
                id: "e-bare",
                name: null,
                note: "",
                start: "2026-03-04T15:20:00.000Z",
                startLocalDay: "2026-03-04",
                startLocalHour: 10,
                timezone: "UTC",
              },
              {
                attributes: [],
                durationMinutes: null,
                end: null,
                groups: [],
                id: "e-open",
                name: "Open",
                note: "",
                start: null,
                startLocalDay: null,
                startLocalHour: null,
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

      const [bare] = await readCalendarEvents(client, [flat(100)]);

      expect(bare?.eventPage?.events[0]).toMatchObject({
        durationMinutes: 0,
        name: "",
      });
      expect(bare?.eventPage?.events[1]).toStrictEqual({
        attributes: [],
        color: null,
        durationMinutes: Infinity,
        end: OPEN_END,
        id: "e-open",
        name: "Open",
        note: "",
        start: OPEN_START,
        startLocalDay: null,
        startLocalHour: null,
        timezone: "UTC",
      });

      client.clear();
      stubFetch(Response.json({ data: {} }));

      await expect(readCalendarEvents(client, [flat(1)])).rejects.toThrow(
        "calendarEvents",
      );
    });

    it("rejects every read and keeps none when GraphQL returns errors", async () => {
      expect.hasAssertions();

      const failure = { data: null, errors: [{ message: "c1 failed" }] };

      stubFetch(Response.json(failure), Response.json(failure));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const first = readCalendarEvents(client, [flat(1)]);
      const second = readCalendarEvents(client, [grouped("body", 1)]);

      await expect(first).rejects.toThrow("c1 failed");
      await expect(second).rejects.toThrow("c1 failed");
      expect(listKeptReads()).toStrictEqual([]);
    });

    it("answers a plain read, and concurrent reads each by its own request", async () => {
      const api = serveCalendarApi();
      const [plain] = await readCalendarEvents(client, [flat(100)]);

      expect(plain?.eventPage?.events.length).toBeGreaterThan(0);

      const march = {
        root: condition("date", "BETWEEN", ["2026-03-01", "2026-03-31"]),
      };
      const [first, second] = await Promise.all([
        readCalendarEvents(client, [
          {
            metrics: ["events"],
            query: { filtering: march, pagination: { page: 1, size: 100 } },
          },
        ]),
        readCalendarEvents(client, [
          {
            metrics: ["events"],
            query: { ...grouped("body", 100).query, filtering: march },
          },
        ]),
      ]);

      expect(api.requests.calendarEvents).toHaveLength(3);
      expect(first[0]?.values[0]?.value).toBe(4);
      expect(second[0]?.groupPage?.nodes.length).toBeGreaterThan(0);
    });
  });
});
