import { describe, expect, it } from "vitest";

import {
  dateRule,
  monthRule,
} from "../../../../../../../../../../../testing/event-filters";
import { CATALOG } from "../../../../../../../../../../../testing/metrics/metric-catalog";
import { chooseMetrics } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities";
import { resolveTreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.utilities";
import { readSelectedMetrics } from "../../../../../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { toEventFilterInput } from "../../calendar-events-api.utilities";

import {
  appendCountCalls,
  applySpanCounts,
  countPeriods,
  planGroupTree,
  toSpanRead,
} from "./calendar-group-plan.utilities";

import type {
  CalendarEventsRead,
  GroupNodeRead,
  LevelsGrouping,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

const ANCHOR = parseCalendarDate("2026-03-15", new Date());
const GROUPING = { levels: ["year", "month"] };
const MARCH = { filter: [dateRule("2026-03-15")] } as const;
const METRICS = ["unique-names", "duration"];
// The link names the duration metric in full; `duration` is the column.
const SELECT = ["unique-names", "total-duration"];

/** The tree a load plans for a link: the metrics chosen from the catalog for a metric layout, its inputs, then the plan. */
function plan(
  search: CalendarSearch,
  context: Readonly<{
    filter?: ReturnType<typeof toEventFilterInput>;
    grouping?: LevelsGrouping;
  }> = {},
): ReturnType<typeof planGroupTree> {
  const chosen = chooseMetrics(CATALOG, {
    layout: search.layout,
    linked: readSelectedMetrics(search.selecting),
    sort: search.sorting?.levels ?? [],
  });
  const inputs = resolveTreeInputs(search, {
    anchor: ANCHOR,
    catalog: CATALOG,
    chosen,
    facets: [],
    filter: context.filter ?? null,
    grouping: context.grouping ?? GROUPING,
  });

  return planGroupTree(search, inputs);
}

/** Counts by the period of one edge, an open one under "". */
function toEdges(
  edges: readonly (readonly [null | string, number])[],
): Map<string, number> {
  return new Map(edges.map(([period, count]) => [period ?? "", count]));
}

describe(planGroupTree, () => {
  it.each([undefined, "calendar-month"] as const)(
    "reads the month's tree by the month's query, to the last page, for %s",
    (layout) => {
      const planned = plan({ ...MARCH, layout });

      expect(planned?.query).toStrictEqual(
        toCalendarInputQuery({
          anchor: ANCHOR,
          filter: null,
          grouping: GROUPING,
          layout: "calendar-month",
          sort: [],
        }),
      );
      expect(planned?.query).toMatchObject({
        extras: {
          periods: {
            by: "day",
            first: expect.any(String),
            last: expect.any(String),
          },
        },
        pageSize: 500,
      });
      expect(planned?.options.isEveryPage).toBe(true);
    },
  );

  it("reads the timeline's tree by the timeline's query, over its scale, to the last page", () => {
    const planned = plan({
      ...MARCH,
      filtering: { rules: [dateRule("2026-03-15", "2026-03-21")] },
      layout: "timeline",
    });

    expect(planned?.query).toStrictEqual(
      toTimelineInputQuery({
        anchor: ANCHOR,
        filter: null,
        grouping: GROUPING,
        scale: "week",
        sort: [],
      }),
    );
    expect(planned?.options.isEveryPage).toBe(true);

    const monthly = plan({
      filtering: { rules: [monthRule("2026-03-15")] },
      layout: "timeline",
    });

    expect(monthly?.query).toStrictEqual(
      toTimelineInputQuery({
        anchor: ANCHOR,
        filter: null,
        grouping: GROUPING,
        scale: "month",
        sort: [],
      }),
    );
  });

  it("reads the table's tree by the table's query, with its columns, page and rows, to the first page", () => {
    const planned = plan({
      layout: "table",
      pagination: { page: 2, size: 25 },
      selecting: { attributes: ["name", "duration"] },
    });

    expect(planned?.query).toStrictEqual({
      days: ["2026-03-01", "2026-03-31"],
      extras: { columns: ["group", "name", "duration"] },
      filter: null,
      grouping: GROUPING,
      page: 2,
      pageSize: 25,
      select: { columns: ["name", "duration"] },
      sort: undefined,
    });
    expect(planned?.options.isEveryPage).toBe(false);
  });

  it("selects every attribute for the table's colors only while they are on, and counts the default columns when the link names none", () => {
    const planned = plan({
      ...MARCH,
      display: [],
      layout: "table",
    });

    expect(planned?.query.select).toStrictEqual({
      attributes: [],
      columns: ["name", "start", "end"],
    });
    expect(planned?.query.extras).toStrictEqual({
      columns: ["group", "name", "start", "end"],
    });
  });

  it.each(["charts", "totals"] as const)(
    "reads the %s tree by the metric query, over the days to the last the link names, to the first page",
    (layout) => {
      const planned = plan({
        ...MARCH,
        filtering: { rules: [dateRule("2026-03-15", "2026-03-20")] },
        layout,
        selecting: { attributes: [], metrics: SELECT },
      });

      expect(planned?.query).toStrictEqual(
        toMetricInputQuery({
          compare: false,
          days: ["2026-03-15", "2026-03-20"],
          filter: null,
          grouping: GROUPING,
          readMetrics: METRICS,
          sort: [],
          zeroIfEmpty: METRICS,
        }),
      );
      expect(planned?.query).toMatchObject({
        extras: { compareToPrevious: false, metrics: METRICS },
        pageSize: 500,
      });
      expect(planned?.options.isEveryPage).toBe(false);
    },
  );

  it("compares only when the link compares and the grouping allows", () => {
    const compared = {
      ...MARCH,
      display: ["colors", "compare"] as ("colors" | "compare")[],
      layout: "totals",
      selecting: { attributes: [], metrics: SELECT },
    } as const;

    const comparable = plan(compared, {
      grouping: { levels: ["weekday"] },
    });
    const ruledOut = plan(compared);

    expect(comparable?.query.extras).toMatchObject({ compareToPrevious: true });
    expect(ruledOut?.query.extras).toMatchObject({
      compareToPrevious: false,
    });
  });

  it("reads by the filter as the API's input and the sorts it orders, none by a metric", () => {
    const filter = toEventFilterInput([]);
    const search: CalendarSearch = {
      ...MARCH,
      layout: "calendar-month",
      sorting: {
        levels: [
          { field: "name", order: "ASCENDING" },
          { field: "events", order: "DESCENDING" },
        ],
      },
    };
    const planned = plan(search, { filter });

    expect(planned?.query.filter).toStrictEqual(filter);
    expect(planned?.query.sort).toHaveLength(1);
  });

  it.each(["calendar-week", "calendar-day"] as const)(
    "reads the %s's tree by the calendar's query, to the last page",
    (layout) => {
      const planned = plan({ ...MARCH, layout });

      expect(planned?.query).toStrictEqual(
        toCalendarInputQuery({
          anchor: ANCHOR,
          grouping: GROUPING,
          layout,
          sort: [],
        }),
      );
      expect(planned?.options).toStrictEqual({ isEveryPage: true, open: [] });
    },
  );

  it.each([
    "calendar-month",
    "calendar-week",
    "calendar-day",
    "timeline",
    "table",
    "charts",
    "totals",
  ] as const)("reads no tree for the %s without a grouping", (layout) => {
    expect(plan({ ...MARCH, layout }, { grouping: { levels: [] } })).toBeNull();
  });

  describe("the open groups", () => {
    const OPEN = ["/0:2026", "2026-03-04/0:2026/1:2026-03"];

    it("holds the groups open on a day for the month alone, which draws them there", () => {
      const month = plan({
        ...MARCH,
        layout: "calendar-month",
        open: OPEN,
      });
      const table = plan({ ...MARCH, layout: "table", open: OPEN });
      const timeline = plan({ ...MARCH, layout: "timeline", open: OPEN });

      expect(month?.options.open).toStrictEqual([
        "/0:2026",
        "/0:2026/1:2026-03",
      ]);
      expect(table?.options.open).toStrictEqual(["/0:2026"]);
      expect(timeline?.options.open).toStrictEqual(["/0:2026"]);
    });

    it.each(["calendar-week", "calendar-day"] as const)(
      "holds for the %s the groups open in an all-day column, and none open only in an hour-grid block",
      (layout) => {
        const planned = plan({
          ...MARCH,
          layout,
          open: ["a2026-03-15/0:2026", "2026-03-04/0:2025", "b1/0:2024"],
        });

        expect(planned?.options.open).toStrictEqual(["/0:2026"]);
      },
    );

    it("leaves out a group whose parent the link does not hold open, which the page never seeds", () => {
      const planned = plan({
        ...MARCH,
        layout: "calendar-month",
        open: ["/0:2026/1:2026-03"],
      });

      expect(planned?.options.open).toStrictEqual([]);
    });
  });

  describe(countPeriods, () => {
    const window = {
      by: "day",
      first: "2026-03-10",
      last: "2026-03-14",
    } as const;

    it.each([
      [
        "an event inside one day",
        [["2026-03-11", 1]],
        [["2026-03-11", 1]],
        [["2026-03-11", 1]],
      ],
      [
        "an event over several days",
        [["2026-03-11", 2]],
        [["2026-03-13", 2]],
        [
          ["2026-03-11", 2],
          ["2026-03-12", 2],
          ["2026-03-13", 2],
        ],
      ],
      [
        "starts before the window and ends after it",
        [["2026-01-01", 1]],
        [["2026-12-31", 1]],
        [
          ["2026-03-10", 1],
          ["2026-03-11", 1],
          ["2026-03-12", 1],
          ["2026-03-13", 1],
          ["2026-03-14", 1],
        ],
      ],
      [
        "an open start and an open end",
        [
          [null, 1],
          ["2026-03-13", 1],
        ],
        [
          ["2026-03-11", 1],
          [null, 1],
        ],
        [
          ["2026-03-10", 1],
          ["2026-03-11", 1],
          ["2026-03-13", 1],
          ["2026-03-14", 1],
        ],
      ],
    ] as const)("counts %s on each day it runs", (_, starts, ends, days) => {
      expect.hasAssertions();

      expect(
        countPeriods({ ends: toEdges(ends), starts: toEdges(starts) }, window),
      ).toStrictEqual(days.map(([period, count]) => ({ count, period })));
    });

    it("counts an event in every month it crosses, over a year's end and with an edge open", () => {
      const year = { by: "month", first: "2026-01", last: "2026-12" } as const;
      const edges = {
        ends: toEdges([
          ["2026-02", 2],
          ["2027-01", 1],
        ]),
        starts: toEdges([
          ["2025-12", 2],
          ["2026-11", 1],
          ["2026-12", 1],
        ]),
      };

      expect(countPeriods(edges, year)).toStrictEqual([
        { count: 2, period: "2026-01" },
        { count: 2, period: "2026-02" },
        { count: 1, period: "2026-11" },
        { count: 2, period: "2026-12" },
      ]);
    });
  });

  describe("the day counts", () => {
    it("asks each group's start days and end days, over the same filter", () => {
      expect.hasAssertions();

      const calls: Parameters<typeof appendCountCalls>[2] = [];

      appendCountCalls(
        {
          clauses: [],
          grouping: { levels: ["body"] },
          pagination: { page: 1, size: 100 },
        },
        { periods: { by: "day", first: "2026-03-01", last: "2026-03-31" } },
        calls,
      );

      expect(calls.map((call) => call.query.grouping?.levels)).toStrictEqual([
        ["body", "day"],
        ["body", "end-day"],
      ]);
    });
  });

  describe(applySpanCounts, () => {
    it("gives each group its count through every span, in the order asked", () => {
      const node: GroupNodeRead = {
        count: 5,
        events: null,
        hasChildren: false,
        id: "/0:alpha",
        key: "alpha",
        label: "Alpha",
        level: 0,
      };
      const counted = (value: number): CalendarEventsRead => ({
        eventPage: null,
        groupPage: {
          nodes: [
            {
              key: "alpha",
              label: "Alpha",
              values: [{ metric: "events", previous: null, value }],
            },
          ],
          page: { count: 1, page: 1, size: 1000, total: 1 },
        },
        timezone: "UTC",
        values: [],
      });

      const spans = toSpanRead([node], [[1], [0]], {
        spans: [
          { first: "2026-03-01", last: "2026-03-03" },
          { first: "2026-03-02", last: "2026-03-04" },
        ],
      });
      applySpanCounts(
        [{ periods: null, spans }],
        [counted(2), counted(0)].map((answer) => answer.groupPage?.nodes ?? []),
      );

      expect(node.spanCounts).toStrictEqual([0, 2]);
    });
  });
});
