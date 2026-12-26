import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { toReadResponse } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { toMockCall } from "../../../../../../../testing/calendar/calendar-api/calendar-request";

import { readGroupBatch, toOpenGroupCall } from "./group-pages-api.utilities";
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

const YEAR_ASPECTS: EventsReadQuery = {
  days: ["2026-01-01", "2026-12-31"],
  grouping: { levels: ["simple-aspect"] },
};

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
});
