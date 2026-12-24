import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { toReadResponse } from "../../../../../../../testing/calendar/calendar-api/calendar-api";

import {
  findGroupPages,
  readGroupBatch,
  toOpenGroupCall,
} from "./group-pages-api.utilities";
import { toCalendarEventsInput } from "./hooks/use-group-levels/calendar-events-api.utilities";
import { parseGroupPath } from "./hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-extras.utilities";

import type { PaginationInput } from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  OpenGroupCallQuery,
  OpenGroupStep,
} from "../../../../../calendar-frame/events-api.types";

const API_PAGE_INFO = { count: 1, page: 1, size: 100 };

function openCall(
  query: OpenGroupCallQuery,
  path: readonly OpenGroupStep[],
  pagination?: PaginationInput,
  isLeaf?: boolean,
): CalendarEventsCall {
  return toOpenGroupCall(
    {
      base: toCalendarEventsInput(
        isLeaf ? { ...query, extras: undefined } : query,
      ),
      isLeaf,
      pagination,
    },
    path,
  );
}

const MARCH_ASPECTS: OpenGroupCallQuery = {
  days: ["2026-03-01", "2026-03-31"],
  grouping: { levels: [{ field: "tag:simple-aspect" }] },
};

/** One group of an answer, by its events, on a day when counted by day. */
function group(key: null | string, events: number, day?: string): object {
  const label = key ?? "Other";

  return {
    levels: [
      { key, label },
      ...(day ? [{ key: `during_day_${day}`, label: day }] : []),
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
      expect(parseGroupPath("/0:body_mars")).toStrictEqual([
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:simple-aspect_conjunct/1:body_mars"),
      ).toStrictEqual([
        { key: "simple-aspect_conjunct" },
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(toOpenGroupCall, () => {
    it("removes one level per opened tag step, adds IS_ANY_OF filters, and ensures events metric", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: {
            levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
          },
        },
        [{ key: "simple-aspect_conjunct" }],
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
            values: ["simple-aspect_conjunct"],
          },
        ],
        grouping: [["body"]],
        selection: ["events"],
      });
    });

    it("adds time-key filters for start, end_, and during_ edges", () => {
      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: {
              levels: [
                { field: "month" },
                { field: "end-day" },
                { field: "during-month" },
                { field: "tag:body" },
              ],
            },
          },
          [
            { key: "month_2026_03" },
            { key: "end_day_2026_03_04" },
            { key: "during_month_2026_03" },
          ],
        ),
      ).toStrictEqual({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          { operator: "IS_ANY_OF", values: ["month_2026_03"] },
          { operator: "IS_ANY_OF", values: ["end_day_2026_03_04"] },
          { operator: "IS_ANY_OF", values: ["during_month_2026_03"] },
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
            grouping: {
              levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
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
          values: ["simple-aspect"],
        },
      ]);

      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: {
              levels: [
                {
                  field: "tag:*",
                  tags: ["body_mars", "body_sun"],
                },
                { field: "tag:sign" },
              ],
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
          values: ["body_mars", "body_sun"],
        },
      ]);
    });

    it("omits grouping and extras columns when a nested path reaches leaf events, and applies pagination override", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: { columns: ["group", "name", "tag:sign"] },
          grouping: {
            levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
          },
          select: { columns: ["name", "start"] },
        },
        [{ key: "simple-aspect_conjunct" }, { key: "body_mars" }],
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
          { operator: "IS_ANY_OF", values: ["simple-aspect_conjunct"] },
          { operator: "IS_ANY_OF", values: ["body_mars"] },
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
            days: true,
            spans: [
              { first: "2026-02-23", last: "2026-04-05" },
              { first: "2026-03-02", last: "2026-03-08" },
            ],
          },
          grouping: {
            levels: [{ field: "tag:planet" }, { field: "tag:sign" }],
          },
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
                  levels: [{ key: "simple-aspect_conjunct", label: "Simple" }],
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
                  levels: [{ key: "body_mars", label: "Mars" }],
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
          grouping: {
            levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
          },
        },
        { depth: 3, page: { limit: 100, page: 1 }, parents: [] },
      );

      expect(pages.map((read) => read.parent)).toStrictEqual([
        "",
        "/0:simple-aspect_conjunct",
      ]);
      expect(pages[0]?.nodes[0]).toMatchObject({
        count: 1,
        events: null,
        hasChildren: true,
        id: "/0:simple-aspect_conjunct",
        level: 0,
      });
      expect(pages[1]?.nodes[0]).toMatchObject({
        count: 1,
        events: { page: { total: 0 } },
        hasChildren: false,
        id: "/0:simple-aspect_conjunct/1:body_mars",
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
                levels: [{ key: "body_mars", label: "Mars" }],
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
          grouping: { levels: [{ field: "tag:body" }] },
        },
        {
          depth: 1,
          extras: { columns: ["group", "number", "name", "tag:sign"] },
          page: { limit: 100, page: 1 },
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

    it("reads dayCounts for keyed, Other and empty-day groups in one read beside the page", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        toReadResponse(
          groups([
            group("simple-aspect_conjunct", 1),
            group(null, 2),
            group("compound-aspect_yod", 0),
          ]),
        ),
        toReadResponse(
          groups([
            group("simple-aspect_conjunct", 1, "2026_03_04"),
            group("simple-aspect_conjunct", 1, "2026_03_06"),
            group(null, 2, "2026_03_05"),
          ]),
        ),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: { days: true },
        page: { limit: 100, page: 1 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(2);
      expect(readBody(stub, 1)).toContain('["during_day"]');
      expect(pages[0]?.nodes.map((node) => node.dayCounts)).toStrictEqual([
        [
          { count: 1, day: "2026-03-04" },
          { count: 1, day: "2026-03-06" },
        ],
        [{ count: 2, day: "2026-03-05" }],
        [],
      ]);
      expect(pages[0]?.nodes[0]).not.toHaveProperty("values");
    });

    it("reads every page of day counts when they pass one, together", async () => {
      expect.hasAssertions();

      const stub = vi.fn<typeof fetch>();

      stub
        .mockResolvedValueOnce(
          toReadResponse(groups([group("simple-aspect_conjunct", 3)])),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect_conjunct", 1, "2026_03_04")], 3),
          ),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect_conjunct", 1, "2026_03_05")], 3),
          ),
        )
        .mockResolvedValueOnce(
          toReadResponse(
            groups([group("simple-aspect_conjunct", 1, "2026_03_06")], 3),
          ),
        );
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: { days: true },
        page: { limit: 100, page: 1 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(4);
      expect(readBody(stub, 2)).toContain('"page":2');
      expect(readBody(stub, 3)).toContain('"page":3');
      expect(
        pages[0]?.nodes[0]?.dayCounts?.map(({ day }) => day),
      ).toStrictEqual(["2026-03-04", "2026-03-05", "2026-03-06"]);
    });

    it("counts 0 through a span whose read lacks the group", async () => {
      expect.hasAssertions();

      stubFetch(
        toReadResponse(
          groups([
            group("simple-aspect_conjunct", 2),
            group("compound-aspect_yod", 1),
          ]),
        ),
        toReadResponse(groups([group("compound-aspect_yod", 1)])),
        toReadResponse(groups([group("simple-aspect_conjunct", 2)])),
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
        page: { limit: 100, page: 1 },
        parents: [],
      });

      expect(
        pages[0]?.nodes.map((node) => [node.key, node.spanCounts]),
      ).toStrictEqual([
        ["simple-aspect_conjunct", [0, 2]],
        ["compound-aspect_yod", [1, 0]],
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
          grouping: {
            levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
          },
        },
        { depth: 1, page: { limit: 100, page: 1 }, parents: [] },
      );

      expect(readBody(stub)).toContain('"grouping":[["simple-aspect"]]');
    });

    it("leaves compare-only groups no days, and asks none of the previous period", async () => {
      expect.hasAssertions();

      const stub = stubFetch(
        toReadResponse(groups([group("simple-aspect_conjunct", 1)])),
        toReadResponse(groups([group("compound-aspect_yod", 1)])),
        toReadResponse(
          groups([group("simple-aspect_conjunct", 1, "2026_03_04")]),
        ),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(client, MARCH_ASPECTS, {
        depth: 1,
        extras: { compareToPrevious: true, days: true, metrics: ["events"] },
        page: { limit: 100, page: 1 },
        parents: [],
      });

      expect(stub).toHaveBeenCalledTimes(3);
      expect(
        stub.mock.calls.filter((_, at) =>
          readBody(stub, at).includes('["during_day"]'),
        ),
      ).toHaveLength(1);
      expect(
        pages[0]?.nodes.map((node) => [node.key, node.dayCounts, node.values]),
      ).toStrictEqual([
        [
          "compound-aspect_yod",
          [],
          [{ metric: "events", previous: 1, value: 0 }],
        ],
        [
          "simple-aspect_conjunct",
          [{ count: 1, day: "2026-03-04" }],
          [{ metric: "events", previous: 0, value: 1 }],
        ],
      ]);
    });

    it("asks no days of an ungrouped read", () => {
      expect(
        openCall(
          { days: ["2026-03-01", "2026-03-31"], extras: { days: true } },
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
                  levels: [{ key: "simple-aspect_conjunct", label: "Simple" }],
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
                  levels: [{ key: "simple-aspect_conjunct", label: "Simple" }],
                  values: [{ field: "events", value: 1 }],
                },
                {
                  levels: [{ key: "compound-aspect_yod", label: "Compound" }],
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
          grouping: { levels: [{ field: "tag:simple-aspect" }] },
        },
        {
          depth: 1,
          extras: {
            compareToPrevious: true,
            metrics: ["events", "unique-names"],
          },
          page: { limit: 100, page: 1 },
          parents: [],
        },
      );

      expect(pages[0]?.nodes.map((node) => node.key)).toStrictEqual([
        "compound-aspect_yod",
        "simple-aspect_conjunct",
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
                  levels: [{ key: "body_mars", label: "Mars" }],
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
          grouping: { levels: [{ field: "tag:body" }] },
          sort: [{ sortDirection: "ASC", sortKey: "NAME" }],
        },
        { depth: 4, page: { limit: 100, page: 1 }, parents: [] },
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
        .mockResolvedValueOnce(toReadResponse(groups([group("body_mars", 1)])));
      vi.stubGlobal("fetch", stub);
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const pages = await findGroupPages(
        client,
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: {
            levels: [{ field: "tag:simple-aspect" }, { field: "tag:body" }],
          },
        },
        {
          depth: 1,
          page: { limit: 100, page: 1 },
          parents: ["/0:simple-aspect_conjunct"],
        },
      );

      expect(pages[0]?.parent).toBe("/0:simple-aspect_conjunct");
      expect(pages[0]?.nodes.map((node) => node.id)).toStrictEqual([
        "/0:simple-aspect_conjunct/1:body_mars",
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
            grouping: { levels: [{ field: "tag:body" }] },
          },
          { events: [{ page: 1, parent: "/0:body_mars" }], levels: [] },
        ),
      ).resolves.toStrictEqual({ events: [], levels: [] });
    });
  });
});
