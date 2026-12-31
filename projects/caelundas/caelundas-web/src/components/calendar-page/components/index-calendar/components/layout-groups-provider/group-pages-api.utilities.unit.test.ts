import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { toReadResponse } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  groups,
  openCall,
  readBody,
  YEAR_ASPECTS,
} from "../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import {
  COUNT_PAGE_SIZE,
  OPENED_COUNT_PAGE_SIZE,
} from "../../../../../calendar-frame/events-api.constants";

import { readGroupBatch, toOpenGroupCall } from "./group-pages-api.utilities";

const client = createTestQueryClient();

const NO_EVENTS = {
  eventPage: {
    nodes: [],
    pageInfo: { count: 0, page: 1, size: 100 },
    totalCount: 0,
  },
  groupPage: null,
  timezone: "UTC",
};

describe("group pages api", () => {
  beforeEach(() => {
    client.clear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe(toOpenGroupCall, () => {
    it("removes one facet per opened attribute step, adds IS_ANY_OF filters, and ensures events metric", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          grouping: { facets: ["simple-aspect", "body"] },
        },
        [{ key: "simple-aspect-conjunction" }],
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
            values: ["simple-aspect-conjunction"],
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
            grouping: { facets: ["month", "end-day", "end-decade", "body"] },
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

    it("negates the opened facet's entries for Other on single-entry and multi-entry facets", () => {
      expect(
        openCall(
          {
            days: ["2026-03-01", "2026-03-31"],
            grouping: { facets: ["simple-aspect", "body"] },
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
    });

    it("omits grouping and extras columns when a nested path reaches leaf events, and applies pagination override", () => {
      const call = openCall(
        {
          days: ["2026-03-01", "2026-03-31"],
          extras: { columns: ["group", "name", "sign"] },
          grouping: { facets: ["simple-aspect", "body"] },
          select: { columns: ["name", "start"] },
        },
        [{ key: "simple-aspect-conjunction" }, { key: "body-mars" }],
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
          { operator: "IS_ANY_OF", values: ["simple-aspect-conjunction"] },
          { operator: "IS_ANY_OF", values: ["body-mars"] },
        ],
        pagination: { page: 2, size: 25 },
        selection: ["name", "start"],
      });
    });
  });

  describe(readGroupBatch, () => {
    it("asks every group open together in few requests, far below the API's body limit, with many groups open", async () => {
      expect.hasAssertions();

      // 39 groups and their counts, at 32 paths a request.
      const stub = stubFetch(
        ...[32, 32, 7, 7].map((length) =>
          toReadResponse(...Array.from({ length }, () => groups([]))),
        ),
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
          grouping: { facets: ["planet", "sign"] },
        },
        {
          events: [],
          facets: Array.from({ length: 39 }, (_, index) => ({
            page: 1,
            parent: `/0:planet_${String(index)}`,
          })),
        },
      );

      expect(stub).toHaveBeenCalledTimes(4);

      for (const [at] of stub.mock.calls.entries()) {
        const body = readBody(stub, at);

        expect(new TextEncoder().encode(body).length).toBeLessThan(102_400);
      }
    });

    it.each([
      ["an opened group's", "/0:body-mars", OPENED_COUNT_PAGE_SIZE],
      ["the top facet's", "", COUNT_PAGE_SIZE],
    ])("sums %s counts over every page", async (_name, parent, size) => {
      expect.hasAssertions();

      const day = "2026-03-01";
      /** One row of the group, its events all on the one day. */
      const row = (value: number, periods: string[]): object => ({
        facets: ["sign-aries", ...periods].map((key) => ({ key, label: key })),
        values: [{ field: "events", value }],
      });
      const periods = [`day-${day}`, `end-day-${day}`];
      const stub = stubFetch(
        toReadResponse(groups([row(2, periods)], 2)),
        toReadResponse(groups([row(5, [])])),
        toReadResponse(groups([row(3, periods)], 2)),
      );
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      const { facets } = await readGroupBatch(
        client,
        {
          days: [day, day],
          extras: { periods: { by: "day", first: day, last: day } },
          grouping: { facets: ["body", "sign"] },
        },
        { events: [], facets: [{ page: 1, parent }] },
      );

      expect(facets[0]?.nodes[0]?.periodCounts).toStrictEqual([
        { count: 5, period: day },
      ]);
      expect(stub).toHaveBeenCalledTimes(3);
      expect(readBody(stub, 2)).toContain(JSON.stringify({ page: 2, size }));
    });
  });

  describe("a group's events in one place", () => {
    it("reads the events of a year's month alone", async () => {
      expect.hasAssertions();

      const stub = stubFetch(toReadResponse(NO_EVENTS));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await readGroupBatch(client, YEAR_ASPECTS, {
        events: [{ page: 1, parent: "2026-02/0:simple-aspect-conjunction" }],
        facets: [],
      });

      const body = readBody(stub);

      expect(body).toContain('"values":["2026-02-01","2026-02-28"]');
      expect(body).toContain('/simple-aspect-conjunction"]');
      expect(body).not.toContain("2026-12-31");
    });

    it("reads for a bar only the events overlapping both ends of its span", async () => {
      expect.hasAssertions();

      const stub = stubFetch(toReadResponse(NO_EVENTS));
      vi.stubEnv("VITE_CAELUNDAS_API_URL", "");

      await readGroupBatch(client, YEAR_ASPECTS, {
        events: [
          { page: 1, parent: "q2026-04-01/0:simple-aspect-conjunction" },
        ],
        facets: [],
      });

      const body = readBody(stub);

      expect(body).toContain('"values":["2026-04-01","2026-04-01"]');
      expect(body).toContain('"values":["2026-06-30","2026-06-30"]');
    });
  });
});
