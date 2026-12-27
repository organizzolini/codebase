import { beforeEach, describe, expect, it } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import {
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";

import { chooseMetrics, readLayoutMetrics } from "./calendar-metrics.utilities";

import type { ReadLayoutMetricsOptions } from "./calendar-metrics.types";

const DAYS = ["2026-03-01", "2026-03-31"] as const;

function createOptions(
  change: Partial<ReadLayoutMetricsOptions> = {},
): ReadLayoutMetricsOptions {
  return {
    chosen: { metrics: ["events"], readMetrics: ["events"] },
    compare: false,
    days: DAYS,
    filter: null,
    grouping: { levels: ["body"] },
    ...change,
  };
}

const client = createTestQueryClient();

describe("calendar metrics", () => {
  beforeEach(() => {
    client.clear();
  });

  describe(chooseMetrics, () => {
    it("leaves the dates out of the Charts, not out of the Totals", () => {
      expect(
        chooseMetrics(CATALOG, {
          layout: "charts",
          selecting: { attributes: [], metrics: ["first-start", "events"] },
          sort: [],
        }),
      ).toStrictEqual({
        metrics: ["events"],
        readMetrics: ["events"],
        zeroIfEmpty: ["events"],
      });
      expect(
        chooseMetrics(CATALOG, {
          layout: "totals",
          selecting: {
            attributes: [],
            metrics: [
              "first-start",
              "events",
              "covered-duration",
              "covered-percent",
              "average-duration",
            ],
          },
          sort: [],
        }),
      ).toStrictEqual({
        metrics: [
          "first-start",
          "events",
          "covered-duration",
          "covered-percent",
          "average-duration",
        ],
        readMetrics: [
          "first-start",
          "events",
          "covered-duration",
          "covered-percent",
          "average-duration",
        ],
        zeroIfEmpty: ["events", "covered-duration", "covered-percent"],
      });
    });

    it("reads a metric only a sort orders by, after those shown, none twice, and no attribute", () => {
      expect(
        chooseMetrics(CATALOG, {
          layout: "totals",
          selecting: { attributes: [], metrics: ["unique-names"] },
          sort: [
            { field: "count", order: "ASCENDING" },
            { field: "unique-names", order: "DESCENDING" },
            { field: "event-subtype", order: "ASCENDING" },
            { field: "name", order: "ASCENDING" },
          ],
        }),
      ).toStrictEqual({
        metrics: ["unique-names"],
        readMetrics: ["unique-names", "events"],
        zeroIfEmpty: ["unique-names", "events"],
      });
    });

    it("chooses nothing on a layout that is not a metric one", () => {
      for (const layout of ["calendar-month", undefined] as const) {
        expect(
          chooseMetrics(CATALOG, {
            layout,
            selecting: { attributes: [], metrics: ["events"] },
            sort: [],
          }),
        ).toBeNull();
      }
    });
  });

  describe(readLayoutMetrics, () => {
    it("asks for the metrics read through ungrouped calendarEvents, over the days, and answers the totals of those shown", async () => {
      const api = serveCalendarApi();
      const loaded = await readLayoutMetrics(
        client,
        createOptions({
          chosen: {
            metrics: ["unique-names"],
            readMetrics: ["unique-names", "events"],
          },
        }),
      );

      expect(api.requests.calendarEvents).toHaveLength(1);
      expect(api.requests.calendarEvents).toStrictEqual([
        {
          filtering: [
            { field: "date", operator: "BETWEEN", values: [...DAYS] },
          ],
          pagination: { page: 1, size: 1 },
          selection: ["unique-names", "events"],
        },
      ]);
      expect(loaded.days).toStrictEqual(DAYS);
      expect(loaded.metrics).toStrictEqual(["unique-names"]);
      expect(loaded.readMetrics).toStrictEqual(["unique-names", "events"]);
      expect(loaded.data.total.map((value) => value.metric)).toStrictEqual([
        "unique-names",
      ]);
      expect(loaded.data.total[0]).toStrictEqual({
        metric: "unique-names",
        previous: null,
        value: 4,
      });
    });

    it("sends the filter's rules beside the days", async () => {
      const api = serveCalendarApi();

      await readLayoutMetrics(
        client,
        createOptions({
          filter: {
            condition: { field: "body", operator: "IS", values: ["body-sun"] },
          },
        }),
      );

      expect(api.requests.calendarEvents[0]?.filtering).toStrictEqual([
        { field: "date", operator: "BETWEEN", values: [...DAYS] },
        {
          field: "body",
          operator: "IS_ANY_OF",
          values: ["body-sun"],
        },
      ]);
    });

    it("compares with the period before only when the grouping leaves one to compare with, reading both spans", async () => {
      const api = serveCalendarApi();
      const comparable = await readLayoutMetrics(
        client,
        createOptions({ compare: true, grouping: { levels: ["weekday"] } }),
      );
      const nonComparable = await readLayoutMetrics(
        client,
        createOptions({ compare: true, grouping: { levels: ["month"] } }),
      );

      expect(api.requests.calendarEvents).toHaveLength(2);
      // The two go out together, in no order the answers depend on.
      expect(api.requests.calendarEvents).toStrictEqual(
        expect.arrayContaining([
          {
            filtering: [
              { field: "date", operator: "BETWEEN", values: [...DAYS] },
            ],
            pagination: { page: 1, size: 1 },
            selection: ["events"],
          },
          {
            filtering: [
              {
                field: "date",
                operator: "BETWEEN",
                values: ["2026-01-29", "2026-02-28"],
              },
            ],
            pagination: { page: 1, size: 1 },
            selection: ["events"],
          },
        ]),
      );
      expect(comparable.data.total[0]).toStrictEqual({
        metric: "events",
        previous: 1,
        value: 4,
      });
      expect(nonComparable.data.total[0]).toStrictEqual({
        metric: "events",
        previous: null,
        value: 4,
      });
    });

    it("falls back to null when the previous period answer omits a shown metric", async () => {
      const whole = (values: { field: string; value: number }[]): object => ({
        eventPage: null,
        groupPage: {
          nodes: [{ levels: [], values }],
          pageInfo: { count: 1, page: 1, size: 1 },
          totalCount: 1,
        },
        timezone: "America/New_York",
      });

      stubFetch(
        toReadResponse(
          whole([
            { field: "events", value: 4 },
            { field: "total-duration", value: 120 },
          ]),
        ),
        toReadResponse(whole([{ field: "events", value: 1 }])),
      );

      const loaded = await readLayoutMetrics(
        client,
        createOptions({
          chosen: {
            metrics: ["events", "duration"],
            readMetrics: ["events", "duration"],
          },
          compare: true,
          grouping: { levels: ["weekday"] },
        }),
      );

      expect(loaded.data).toStrictEqual({
        timezone: "America/New_York",
        total: [
          { metric: "events", previous: 1, value: 4 },
          { metric: "duration", previous: null, value: 120 },
        ],
      });
    });

    it("reads the totals with no grouping, however the layout groups", async () => {
      const api = serveCalendarApi();

      await readLayoutMetrics(
        client,
        createOptions({ grouping: { levels: ["weekday"] } }),
      );

      expect(api.requests.calendarEvents).toHaveLength(1);
      expect(api.requests.calendarEvents[0]?.grouping).toBeUndefined();
    });

    it("asks once for the same input, and again for another", async () => {
      const api = serveCalendarApi();

      await readLayoutMetrics(client, createOptions());
      await readLayoutMetrics(client, createOptions());

      expect(api.requests.calendarEvents).toHaveLength(1);

      await readLayoutMetrics(
        client,
        createOptions({ days: ["2026-03-01", "2026-03-07"] }),
      );

      expect(api.requests.calendarEvents).toHaveLength(2);
    });

    it("fails when the read fails, and asks again after it", async () => {
      const api = serveCalendarApi({ metricsError: "The metrics are down" });

      await expect(readLayoutMetrics(client, createOptions())).rejects.toThrow(
        "The metrics are down",
      );

      serveCalendarApi();

      await expect(
        readLayoutMetrics(client, createOptions()),
      ).resolves.toMatchObject({
        metrics: ["events"],
      });
      expect(api.requests.calendarEvents).toHaveLength(1);
    });
  });
});
