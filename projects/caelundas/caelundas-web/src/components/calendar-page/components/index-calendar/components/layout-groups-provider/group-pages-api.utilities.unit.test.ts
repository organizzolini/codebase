import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { toReadResponse } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { toMockCall } from "../../../../../../../testing/calendar/calendar-api/calendar-request";

import {
  findGroupPages,
  readGroupBatch,
  toOpenGroupCall,
} from "./group-pages-api.utilities";
import { toCalendarEventsInput } from "./hooks/use-group-levels/calendar-events-api.utilities";
import { parseGroupPath } from "./hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-extras.utilities";

import type { MockCall } from "../../../../../../../testing/calendar/calendar-api/calendar-request";
import type {
  EventsReadQuery,
  OpenGroupCallQuery,
  OpenGroupStep,
  PageQuery,
} from "../../../../../calendar-frame/events-api.types";

const API_PAGE_INFO = { count: 1, page: 1, size: 100 };

function openCall(
  query: OpenGroupCallQuery,
  path: readonly OpenGroupStep[],
  pagination?: PageQuery,
  isLeaf?: boolean,
): Omit<MockCall, "pagination"> & { pagination?: PageQuery } {
  const { pagination: asked, ...call } = toMockCall(
    toOpenGroupCall(
      {
        base: toCalendarEventsInput(
          isLeaf ? { ...query, extras: undefined } : query,
        ),
        isLeaf,
        pagination,
      },
      path,
    ),
  );

  // The first page of the default size goes unnamed below.
  return asked === undefined || (asked.page === 1 && asked.size === 100)
    ? call
    : { ...call, pagination: asked };
}

const MARCH_DAYS = {
  by: "day",
  first: "2026-03-01",
  last: "2026-03-31",
} as const;

const MARCH_ASPECTS: OpenGroupCallQuery = {
  days: ["2026-03-01", "2026-03-31"],
  grouping: { levels: ["simple-aspect"] },
};

const YEAR_ASPECTS: EventsReadQuery = {
  days: ["2026-01-01", "2026-12-31"],
  grouping: { levels: ["simple-aspect"] },
};

/** One group of an answer, by its events, on a day when counted by day. */
function group(key: null | string, events: number, day?: string): object {
  const label = key ?? "Other";

  return {
    levels: [
      { key, label },
      ...(day ? [{ key: `day-${day}`, label: day }] : []),
    ],
    values: [{ field: "events", value: events }],
  };
}

/** One read's grouped answer, of `count` pages. */
function groups(nodes: readonly object[], count = 1): object {
  return {
    eventPage: null,
    groupPage: {
      nodes,
      pageInfo: { ...API_PAGE_INFO, count },
      totalCount: nodes.length,
    },
    timezone: "UTC",
  };
}

/** The body a stubbed request sent. */
function readBody(stub: ReturnType<typeof stubFetch>, at = 0): string {
  const body = stub.mock.calls[at]?.[1]?.body;

  return typeof body === "string" ? body : "";
}

const client = createTestQueryClient();

describe("group pages api", () => {
  beforeEach(() => {
    client.clear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe(parseGroupPath, () => {
    it("parses empty, single, Other, and nested group ids into open-group steps", () => {
      expect(parseGroupPath("")).toStrictEqual([]);
      expect(parseGroupPath("/0:body-mars")).toStrictEqual([
        { key: "body-mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:simple-aspect-conjunct/1:body-mars"),
      ).toStrictEqual([
        { key: "simple-aspect-conjunct" },
        { key: "body-mars" },
      ]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(toOpenGroupCall, () => {
    it("removes one level per opened attribute step, adds IS_ANY_OF filters, and ensures events metric", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["simple-aspect", "body"] },
        },
        [{ key: "simple-aspect-conjunct" }],
      );

      expect(call).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            operator: "IS_ANY_OF",
            values: ["simple-aspect-conjunct"],
          },
        ],
        grouping: [["body"]],
        selection: ["events"],
      });
    });

    it("adds time-key filters for start and end_ edges", () => {
      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: { levels: ["month", "end-day", "end-decade", "body"] },
          },
          [
            { key: "month-2026-03" },
            { key: "end-day-2026-03-04" },
            { key: "end-decade-2020" },
          ],
        ),
      ).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          { operator: "IS_ANY_OF", values: ["month-2026-03"] },
          { operator: "IS_ANY_OF", values: ["end-day-2026-03-04"] },
          { operator: "IS_ANY_OF", values: ["end-decade-2020"] },
        ],
        grouping: [["body"]],
        selection: ["events"],
      });
    });

    it("negates the opened level's entries for Other on single-entry and multi-entry levels", () => {
      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: { levels: ["simple-aspect", "body"] },
          },
          [{ key: null }],
        ).filtering,
      ).toStrictEqual([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-01", "2026-03-31"],
        },
        {
          negated: true,
          operator: "IS_ANY_OF",
          values: ["simple-aspect"],
        },
      ]);

      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: {
              filters: ["body/body-mars", "body/body-sun"],
              levels: ["body", "sign"],
            },
          },
          [{ key: null }],
        ).filtering,
      ).toStrictEqual([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-01", "2026-03-31"],
        },
        {
          negated: true,
          operator: "IS_ANY_OF",
          values: ["body-mars", "body-sun"],
        },
      ]);
    });

    it("omits grouping and extras columns when a nested path reaches leaf events, and applies pagination override", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: { columns: ["group", "name", "sign"] },
          grouping: { levels: ["simple-aspect", "body"] },
          select: { columns: ["name", "start"] },
        },
        [{ key: "simple-aspect-conjunct" }, { key: "body-mars" }],
        { page: 2, size: 25 },
        true,
      );

      expect(call).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          { operator: "IS_ANY_OF", values: ["simple-aspect-conjunct"] },
          { operator: "IS_ANY_OF", values: ["body-mars"] },
        ],
        pagination: { page: 2, size: 25 },
        selection: ["name", "start"],
      });
    });
  });

  describe(readGroupBatch, () => {
    it("asks one query a request, each far below the API's body limit, with many groups open", async () => {
      expect.hasAssertions();

      // A response's body is read once, so each request needs its own.
      const stub = stubFetch(
        ...Array.from({ length: 1000 }, () => toReadResponse(groups([]))),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await readGroupBatch(
        client,
        {
          days: ["2026-02-23", "2026-04-05"],
          extras: {
            periods: { by: "day", first: "2026-02-23", last: "2026-04-05" },
            spans: [
              { first: "2026-02-23", last: "2026-04-05" },
              { first: "2026-03-02", last: "2026-03-08" },
            ],
          },
          grouping: { levels: ["planet", "sign"] },
        },
        {
          events: [],
          levels: Array.from({ length: 39 }, (_, index) => ({
            page: 1,
            parent: `/0:planet_${String(index)}`,
          })),
        },
      );

      expect(stub.mock.calls.length).toBeGreaterThanOrEqual(39);

      for (const [at] of stub.mock.calls.entries()) {
        const body = readBody(stub, at);

        expect(body.match(/calendarEvents\(/gu)).toHaveLength(1);
        expect(new TextEncoder().encode(body).length).toBeLessThan(10_240);
      }
    });
  });

  describe("a group's events in one place", () => {
    it("reads the events of a year's month alone", async () => {
      expect.hasAssertions();

      const stub = stubFetch(toReadResponse(groups([])));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await readGroupBatch(client, YEAR_ASPECTS, {
        events: [{ page: 1, parent: "2026-02/0:simple-aspect-conjunct" }],
        levels: [],
      });

      const body = readBody(stub);

      expect(body).toContain('"values":["2026-02-01","2026-02-28"]');
      expect(body).toContain('/simple-aspect-conjunct"]');
      expect(body).not.toContain("2026-12-31");
    });

    it("reads for a bar only the events overlapping both ends of its span", async () => {
      expect.hasAssertions();

      const stub = stubFetch(toReadResponse(groups([])));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await readGroupBatch(client, YEAR_ASPECTS, {
        events: [{ page: 1, parent: "q2026-04-01/0:simple-aspect-conjunct" }],
        levels: [],
      });

      const body = readBody(stub);

      expect(body).toContain('"values":["2026-04-01","2026-04-01"]');
      expect(body).toContain('"values":["2026-06-30","2026-06-30"]');
    });
  });

  describe(findGroupPages, () => {
    it("reads nested levels and leaf events through calendarEvents calls without parents or depth", async () => {
      expect.hasAssertions();

      const stub = vi.fn<typeof fetch>();

      stub
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  levels: [{ key: "simple-aspect-conjunct", label: "Simple" }],
                  values: [{ field: "events", value: 1 }],
                },
              ],
              pageInfo: API_PAGE_INFO,
              totalCount: 1,
            },
            timezone: "UTC",
          }),
        )
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  levels: [{ key: "body-mars", label: "Mars" }],
                  values: [{ field: "events", value: 1 }],
                },
              ],
              pageInfo: API_PAGE_INFO,
              totalCount: 1,
            },
            timezone: "UTC",
          }),
        )
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: {
              nodes: [],
              pageInfo: API_PAGE_INFO,
              totalCount: 0,
            },
            groupPage: null,
            timezone: "UTC",
          }),
        );
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["simple-aspect", "body"] },
        },
        { depth: 3, page: { page: 1, size: 100 }, parents: [] },
      );

      expect(pages.map((read) => read.parent)).toStrictEqual([
        "",
        "/0:simple-aspect-conjunct",
      ]);
      expect(pages[0]?.nodes[0]).toMatchObject({
        count: 1,
        events: null,
        hasChildren: true,
        id: "/0:simple-aspect-conjunct",
        level: 0,
      });
      expect(pages[1]?.nodes[0]).toMatchObject({
        count: 1,
        events: { page: { total: 0 } },
        hasChildren: false,
        id: "/0:simple-aspect-conjunct/1:body-mars",
        level: 1,
      });
      expect(pages[1]?.nodes[0]).not.toHaveProperty("columnCounts");

      for (const [, init] of stub.mock.calls) {
        const body = typeof init?.body === "string" ? init.body : "";

        expect(body).toContain("calendarEvents");
        expect(body).not.toContain("eventGroupPages");
      }
    });

    it("maps columnCounts from calendarEvents values when extras.columns is requested", async () => {
      expect.hasAssertions();

      stubFetch(
        toReadResponse({
          eventPage: null,
          groupPage: {
            nodes: [
              {
                levels: [{ key: "body-mars", label: "Mars" }],
                values: [
                  { field: "events", value: 2 },
                  { field: "name", value: 2 },
                  { field: "sign", value: 1 },
                ],
              },
            ],
            pageInfo: API_PAGE_INFO,
            totalCount: 1,
          },
          timezone: "UTC",
        }),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["body"] },
        },
        {
          depth: 1,
          extras: { columns: ["group", "number", "name", "sign"] },
          page: { page: 1, size: 100 },
          parents: [],
        },
      );

      expect(pages[0]?.nodes[0]).toMatchObject({
        columnCounts: [0, 0, 2, 1],
        count: 2,
      });
    });

    it("returns empty batch without fetching when readGroupBatch has no targets", async () => {
      expect.hasAssertions();

      const stub = stubFetch(Response.json({ data: {} }));

      await expect(
        readGroupBatch(
          client,
          { days: ["2026-03-01", "2026-03-31"] },
          { events: [], levels: [] },
        ),
      ).resolves.toStrictEqual({ events: [], levels: [] });
      expect(stub).not.toHaveBeenCalled();
    });

    it("reads each group's events in every month, when asked for months", async () => {
      expect.hasAssertions();

      const aspect = { key: "simple-aspect-conjunct", label: "Conjunct" };
      const started = { key: "month-2026-03", label: "March 2026" };
      const ended = { key: "end-month-2026-05", label: "May 2026" };
      const values = [{ field: "events", value: 3 }];
      const stub = stubFetch(
        toReadResponse(groups([group(aspect.key, 4)])),
        toReadResponse(groups([{ levels: [aspect, started], values }])),
        toReadResponse(groups([{ levels: [aspect, ended], values }])),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, YEAR_ASPECTS, {
        depth: 1,
        extras: { periods: { by: "month", first: "2026-01", last: "2026-12" } },
        page: { page: 1, size: 100 },
        parents: [],
      });

      expect(readBody(stub, 1)).toContain('"month"]');
      expect(readBody(stub, 2)).toContain('"end-month"]');
      expect(pages[0]?.nodes[0]?.periodCounts).toStrictEqual([
        { count: 3, period: "2026-03" },
        { count: 3, period: "2026-04" },
        { count: 3, period: "2026-05" },
      ]);
    });

    it("reads periodCounts for keyed, Other and empty-day groups in two reads beside the page", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        toReadResponse(
          groups([
            group("simple-aspect-conjunct", 1),
            group(null, 2),
            group("compound-aspect-yod", 0),
          ]),
        ),
        toReadResponse(
          groups([
            group("simple-aspect-conjunct", 1, "2026-03-04"),
            group("simple-aspect-conjunct", 1, "2026-03-06"),
            group(null, 2, "2026-03-05"),
          ]),
        ),
        toReadResponse(
          groups([
            group("simple-aspect-conjunct", 1, "2026-03-04"),
            group("simple-aspect-conjunct", 1, "2026-03-06"),
            group(null, 2, "2026-03-05"),
          ]),
        ),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: { periods: MARCH_DAYS },
        page: { page: 1, size: 100 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(3);
      expect(readBody(stub, 1)).toContain('"day"]');
      expect(readBody(stub, 2)).toContain('"end-day"]');
      expect(pages[0]?.nodes.map((node) => node.periodCounts)).toStrictEqual([
        [
          { count: 1, period: "2026-03-04" },
          { count: 1, period: "2026-03-06" },
        ],
        [{ count: 2, period: "2026-03-05" }],
        [],
      ]);
      expect(pages[0]?.nodes[0]).not.toHaveProperty("values");
    });

    it("reads every page of day counts when they pass one, together", async () => {
      expect.hasAssertions();

      const stub = vi.fn<typeof fetch>();

      stub
        .mockResolvedValueOnce(
          toReadResponse(groups([group("simple-aspect-conjunct", 3)])),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect-conjunct", 1, "2026-03-04")], 3),
          ),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([
              group("simple-aspect-conjunct", 1, "2026-03-04"),
              group("simple-aspect-conjunct", 1, "2026-03-05"),
              group("simple-aspect-conjunct", 1, "2026-03-06"),
            ]),
          ),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect-conjunct", 1, "2026-03-05")], 3),
          ),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect-conjunct", 1, "2026-03-06")], 3),
          ),
        );
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: { periods: MARCH_DAYS },
        page: { page: 1, size: 100 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(5);
      expect(readBody(stub, 3)).toContain('"page":2');
      expect(readBody(stub, 4)).toContain('"page":3');
      expect(
        pages[0]?.nodes[0]?.periodCounts?.map(({ period }) => period),
      ).toStrictEqual(["2026-03-04", "2026-03-05", "2026-03-06"]);
    });

    it("counts 0 through a span whose read lacks the group", async () => {
      expect.hasAssertions();

      stubFetch(
        toReadResponse(
          groups([
            group("simple-aspect-conjunct", 2),
            group("compound-aspect-yod", 1),
          ]),
        ),
        toReadResponse(groups([group("compound-aspect-yod", 1)])),
        toReadResponse(groups([group("simple-aspect-conjunct", 2)])),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: {
          spans: [
            { first: "2026-03-01", last: "2026-03-07" },
            { first: "2026-03-08", last: "2026-03-14" },
          ],
        },
        page: { page: 1, size: 100 },
        parents: [],
      });

      expect(
        pages[0]?.nodes.map((node) => [node.key, node.spanCounts]),
      ).toStrictEqual([
        ["simple-aspect-conjunct", [0, 2]],
        ["compound-aspect-yod", [1, 0]],
      ]);
    });

    it("sends only the level it reads of a multi-level grouping", async () => {
      expect.hasAssertions();

      const stub = stubFetch(toReadResponse(groups([])));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["simple-aspect", "body"] },
        },
        { depth: 1, page: { page: 1, size: 100 }, parents: [] },
      );

      expect(readBody(stub)).toContain(
        '"grouping":{"levels":["simple-aspect"]}',
      );
    });

    it("leaves compare-only groups no days, and asks none of the previous period", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        toReadResponse(groups([group("simple-aspect-conjunct", 1)])),
        toReadResponse(groups([group("compound-aspect-yod", 1)])),
        toReadResponse(
          groups([group("simple-aspect-conjunct", 1, "2026-03-04")]),
        ),
        toReadResponse(
          groups([group("simple-aspect-conjunct", 1, "2026-03-04")]),
        ),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: {
          compareToPrevious: true,
          metrics: ["events"],
          periods: MARCH_DAYS,
        },
        page: { page: 1, size: 100 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(4);
      expect(
        stub.mock.calls.filter((_, at) => readBody(stub, at).includes('day"]')),
      ).toHaveLength(2);
      expect(
        pages[0]?.nodes.map((node) => [
          node.key,
          node.periodCounts,
          node.values,
        ]),
      ).toStrictEqual([
        [
          "compound-aspect-yod",
          [],
          [{ metric: "events", previous: 1, value: 0 }],
        ],
        [
          "simple-aspect-conjunct",
          [{ count: 1, period: "2026-03-04" }],
          [{ metric: "events", previous: 0, value: 1 }],
        ],
      ]);
    });

    it("asks no days of an ungrouped read", () => {
      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            extras: { periods: MARCH_DAYS },
          },
          [],
        ),
      ).not.toHaveProperty("selection");
    });

    it("merges compare-to-previous values, compare-only groups before Other", async () => {
      expect.hasAssertions();

      const stub = vi.fn<typeof fetch>();

      stub
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  levels: [{ key: "simple-aspect-conjunct", label: "Simple" }],
                  values: [
                    { field: "events", value: 2 },
                    { field: "unique-names", value: 2 },
                  ],
                },
                {
                  levels: [{ key: null, label: "Other" }],
                  values: [{ field: "events", value: 1 }],
                },
              ],
              pageInfo: API_PAGE_INFO,
              totalCount: 2,
            },
            timezone: "UTC",
          }),
        )
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  levels: [{ key: "simple-aspect-conjunct", label: "Simple" }],
                  values: [{ field: "events", value: 1 }],
                },
                {
                  levels: [{ key: "compound-aspect-yod", label: "Compound" }],
                  values: [
                    { field: "events", value: 3 },
                    { field: "unique-names", value: 2 },
                  ],
                },
              ],
              pageInfo: API_PAGE_INFO,
              totalCount: 2,
            },
            timezone: "UTC",
          }),
        );
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["simple-aspect"] },
        },
        {
          depth: 1,
          extras: {
            compareToPrevious: true,
            metrics: ["events", "unique-names"],
          },
          page: { page: 1, size: 100 },
          parents: [],
        },
      );

      expect(pages[0]?.nodes.map((node) => node.key)).toStrictEqual([
        "compound-aspect-yod",
        "simple-aspect-conjunct",
        null,
      ]);
      expect(pages[0]?.nodes[0]?.values).toStrictEqual([
        { metric: "events", previous: 3, value: 0 },
        { metric: "unique-names", previous: 2, value: null },
      ]);
    });

    it("stops expanding once depth passes leaf events, handles sorting, and reads 0 when events metric is absent", async () => {
      expect.hasAssertions();

      const stub = vi.fn<typeof fetch>();

      stub
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: null,
            groupPage: {
              nodes: [
                {
                  levels: [{ key: "body-mars", label: "Mars" }],
                  values: [],
                },
              ],
              pageInfo: API_PAGE_INFO,
              totalCount: 1,
            },
            timezone: "UTC",
          }),
        )
        .mockResolvedValueOnce(
          toReadResponse({
            eventPage: {
              nodes: [],
              pageInfo: API_PAGE_INFO,
              totalCount: 0,
            },
            groupPage: null,
            timezone: "UTC",
          }),
        );
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["body"] },
          sort: [{ field: "name", order: "ASCENDING" }],
        },
        { depth: 4, page: { page: 1, size: 100 }, parents: [] },
      );

      expect(stub).toHaveBeenCalledTimes(2);
      expect(pages[0]?.nodes[0]).toMatchObject({
        count: 0,
        events: { events: [] },
      });
    });

    it("reads the groups beneath an explicit parent", async () => {
      expect.hasAssertions();

      const stub = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(toReadResponse(groups([group("body-mars", 1)])));
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { levels: ["simple-aspect", "body"] },
        },
        {
          depth: 1,
          page: { page: 1, size: 100 },
          parents: ["/0:simple-aspect-conjunct"],
        },
      );

      expect(pages[0]?.parent).toBe("/0:simple-aspect-conjunct");
      expect(pages[0]?.nodes.map((node) => node.id)).toStrictEqual([
        "/0:simple-aspect-conjunct/1:body-mars",
      ]);
    });

    it("handles event-only readGroupBatch with null eventPage, and Other past grouping depth", async () => {
      expect.hasAssertions();

      expect(
        openCall({ days: ["2026-03-01", "2026-03-31"] }, [{ key: null }]),
      ).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
        ],
      });

      stubFetch(
        toReadResponse({
          eventPage: null,
          groupPage: null,
          timezone: "UTC",
        }),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await expect(
        readGroupBatch(
          client,
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: { levels: ["body"] },
          },
          { events: [{ page: 1, parent: "/0:body-mars" }], levels: [] },
        ),
      ).resolves.toStrictEqual({ events: [], levels: [] });
    });
  });
});
