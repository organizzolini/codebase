import { describe, expect, it } from "vitest";

import { stubFetch } from "@codebase/testing";

import {
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { CATALOG } from "../../../../../../../../../testing/metrics/metric-catalog";
import { CACHED_READS } from "../../../../../../../calendar-frame/events-api.constants";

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
    grouping: [{ field: "tag:body" }],
    ...change,
  };
}

describe("calendar metrics", () => {
  describe(chooseMetrics, () => {
    it("chooses the link's metrics the catalog has, else the layout's defaults", async () => {
      serveCalendarApi();

      await expect(
        chooseMetrics({
          layout: "totals",
          linked: ["progressive-events", "unknown-slug"],
          sort: [],
        }),
      ).resolves.toStrictEqual({
        metrics: ["progressive-events"],
        readMetrics: ["progressive-events"],
        zeroIfEmpty: ["progressive-events"],
      });
      await expect(
        chooseMetrics({ layout: "totals", linked: ["unknown-slug"], sort: [] }),
      ).resolves.toStrictEqual({
        metrics: CATALOG.defaults.totals,
        readMetrics: CATALOG.defaults.totals,
        zeroIfEmpty: [
          "events",
          "unique-names",
          "unique-tags",
          "days-with-events",
          "duration",
        ],
      });
      await expect(
        chooseMetrics({ layout: "charts", linked: undefined, sort: [] }),
      ).resolves.toStrictEqual({
        metrics: CATALOG.defaults.charts,
        readMetrics: CATALOG.defaults.charts,
        zeroIfEmpty: CATALOG.defaults.charts,
      });
    });

    it("leaves the dates out of the Charts, not out of the Totals", async () => {
      serveCalendarApi();

      await expect(
        chooseMetrics({
          layout: "charts",
          linked: ["first-start", "events"],
          sort: [],
        }),
      ).resolves.toStrictEqual({
        metrics: ["events"],
        readMetrics: ["events"],
        zeroIfEmpty: ["events"],
      });
      await expect(
        chooseMetrics({
          layout: "totals",
          linked: [
            "first-start",
            "events",
            "covered-duration",
            "covered-percent",
            "average-duration",
          ],
          sort: [],
        }),
      ).resolves.toStrictEqual({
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

    it("reads a metric only a sort orders by, after those shown, and none twice", async () => {
      serveCalendarApi();

      await expect(
        chooseMetrics({
          layout: "totals",
          linked: ["unique-names"],
          sort: [
            { sortDirection: "ASC", sortKey: "COUNT" },
            {
              metric: "unique-names",
              sortDirection: "DESC",
              sortKey: "METRIC",
            },
            {
              metric: "unknown-metric",
              sortDirection: "ASC",
              sortKey: "METRIC",
            },
            { sortKey: "NAME" },
          ],
        }),
      ).resolves.toStrictEqual({
        metrics: ["unique-names"],
        readMetrics: ["unique-names", "events"],
        zeroIfEmpty: ["unique-names", "events"],
      });
    });

    it("chooses nothing on a layout that is not a metric one, and does not wait for the catalog", async () => {
      const api = serveCalendarApi();

      await expect(
        chooseMetrics({ layout: "month", linked: ["events"], sort: [] }),
      ).resolves.toBeNull();
      await expect(
        chooseMetrics({ layout: undefined, linked: undefined, sort: [] }),
      ).resolves.toBeNull();

      expect(api.requests.catalog).toBe(0);
    });

    it("reads the catalog once however many times it chooses", async () => {
      const api = serveCalendarApi();

      await chooseMetrics({ layout: "charts", linked: undefined, sort: [] });
      await chooseMetrics({ layout: "totals", linked: undefined, sort: [] });

      expect(api.requests.catalog).toBe(1);
    });

    it("fails when the catalog could not be read", async () => {
      serveCalendarApi({ catalogError: "The catalog is down" });

      await expect(
        chooseMetrics({ layout: "totals", linked: undefined, sort: [] }),
      ).rejects.toThrow("The catalog is down");
    });
  });

  describe(readLayoutMetrics, () => {
    it("asks for the metrics read through ungrouped calendarEvents, over the days, and answers the totals of those shown", async () => {
      const api = serveCalendarApi();
      const loaded = await readLayoutMetrics(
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
        createOptions({
          filter: {
            combinator: "AND",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: ["tag:body"],
                values: ["body_luminary_sun"],
              },
            ],
          },
        }),
      );

      expect(api.requests.calendarEvents[0]?.filtering).toStrictEqual([
        { field: "date", operator: "BETWEEN", values: [...DAYS] },
        {
          field: "body",
          operator: "IS_ANY_OF",
          values: ["body_luminary_sun"],
        },
      ]);
    });

    it("compares with the period before only when the grouping leaves one to compare with, reading both spans", async () => {
      const api = serveCalendarApi();
      const comparable = await readLayoutMetrics(
        createOptions({ compare: true, grouping: [{ field: "weekday" }] }),
      );
      const nonComparable = await readLayoutMetrics(
        createOptions({ compare: true, grouping: [{ field: "month" }] }),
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
        createOptions({
          chosen: {
            metrics: ["events", "duration"],
            readMetrics: ["events", "duration"],
          },
          compare: true,
          grouping: [{ field: "weekday" }],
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
        createOptions({ grouping: [{ field: "weekday" }] }),
      );

      expect(api.requests.calendarEvents).toHaveLength(1);
      expect(api.requests.calendarEvents[0]?.grouping).toBeUndefined();
    });

    it("asks once for the same input, and again for another", async () => {
      const api = serveCalendarApi();

      await readLayoutMetrics(createOptions());
      await readLayoutMetrics(createOptions());

      expect(api.requests.calendarEvents).toHaveLength(1);

      await readLayoutMetrics(
        createOptions({ days: ["2026-03-01", "2026-03-07"] }),
      );

      expect(api.requests.calendarEvents).toHaveLength(2);
    });

    it("keeps only the most recent reads, so the oldest is asked again", async () => {
      const api = serveCalendarApi();
      const through = (day: number): ReadLayoutMetricsOptions =>
        createOptions({
          days: ["2025-03-01", `2025-03-${String(day).padStart(2, "0")}`],
        });

      for (let day = 1; day <= CACHED_READS + 1; day += 1) {
        await readLayoutMetrics(through(day));
      }

      expect(api.requests.calendarEvents).toHaveLength(CACHED_READS + 1);

      await readLayoutMetrics(through(CACHED_READS + 1));

      expect(api.requests.calendarEvents).toHaveLength(CACHED_READS + 1);

      await readLayoutMetrics(through(1));

      expect(api.requests.calendarEvents).toHaveLength(CACHED_READS + 2);
    });

    it("fails when the read fails, and asks again after it", async () => {
      const api = serveCalendarApi({ metricsError: "The metrics are down" });

      await expect(readLayoutMetrics(createOptions())).rejects.toThrow(
        "The metrics are down",
      );

      serveCalendarApi();

      await expect(readLayoutMetrics(createOptions())).resolves.toMatchObject({
        metrics: ["events"],
      });
      expect(api.requests.calendarEvents).toHaveLength(1);
    });
  });
});
