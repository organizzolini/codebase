import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { toEventFilterInput } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { resolveTreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.utilities";
import { EMPTY_EVENT_FILTER } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { readSelectedMetrics } from "../../../../../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import { chooseMetrics } from "../../../../../calendar-providers/components/metric-catalog-provider/calendar-metrics.utilities";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";

import {
  applySpanCounts,
  planGroupTree,
  toSpanRead,
} from "./calendar-group-plan.utilities";

import type {
  CalendarEventsRead,
  EventGroupLevelInput,
  GroupNodeRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

const ANCHOR = parseCalendarDate("2026-03-15", new Date());
const GROUPING = [{ field: "year" }, { field: "month" }];
const MARCH = { "layout.date": "2026-03-15" } as const;
const METRICS = ["unique-names", "duration"];
// The link names the duration metric in full; `duration` is the column.
const SELECT = ["unique-names", "total-duration"];

/** The tree a load plans for a link: the metrics chosen from the catalog for a metric layout, its inputs, then the plan. */
async function plan(
  search: CalendarSearch,
  context: Readonly<{
    filter?: ReturnType<typeof toEventFilterInput>;
    grouping?: readonly EventGroupLevelInput[];
  }> = {},
): Promise<ReturnType<typeof planGroupTree>> {
  serveCalendarApi();

  const chosen = await chooseMetrics(client, {
    layout: search.layout,
    linked: readSelectedMetrics(search.select),
    sort: search.sort ?? [],
  });
  const inputs = resolveTreeInputs(search, {
    anchor: ANCHOR,
    chosen,
    facets: [],
    filter: context.filter ?? null,
    grouping: context.grouping ?? GROUPING,
  });

  return planGroupTree(search, inputs);
}

const client = createTestQueryClient();

describe(planGroupTree, () => {
  beforeEach(() => {
    client.clear();
  });

  it.each([undefined, "calendar-month"] as const)(
    "reads the month's tree by the month's query, to the last page, for %s",
    async (layout) => {
      const planned = await plan({ ...MARCH, layout });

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
        extras: { days: true },
        pageSize: 500,
      });
      expect(planned?.options.isEveryPage).toBe(true);
    },
  );

  it("reads the timeline's tree by the timeline's query, over its scale, to the last page", async () => {
    const planned = await plan({
      ...MARCH,
      layout: "timeline",
      "layout.scale": "week",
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

    const monthly = await plan({ ...MARCH, layout: "timeline" });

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

  it("reads the table's tree by the table's query, with its columns, page and rows, to the first page", async () => {
    const planned = await plan({
      ...MARCH,
      layout: "table",
      limit: 25,
      page: 2,
      select: ["name", "duration"],
    });

    expect(planned?.query).toStrictEqual({
      days: ["2026-03-01", "2026-03-31"],
      extras: { columns: ["group", "name", "duration"] },
      filter: null,
      grouping: { levels: GROUPING },
      page: 2,
      pageSize: 25,
      select: { columns: ["name", "duration"] },
      sort: undefined,
    });
    expect(planned?.options.isEveryPage).toBe(false);
  });

  it("selects every tag for the table's colors only while they are on, and counts the default columns when the link names none", async () => {
    const planned = await plan({
      ...MARCH,
      display: [],
      layout: "table",
    });

    expect(planned?.query.select).toStrictEqual({
      columns: ["name", "start", "end"],
      tags: [],
    });
    expect(planned?.query.extras).toStrictEqual({
      columns: ["group", "name", "start", "end"],
    });
  });

  it.each(["charts", "totals"] as const)(
    "reads the %s tree by the metric query, over the days to the last the link names, to the first page",
    async (layout) => {
      const planned = await plan({
        ...MARCH,
        layout,
        "layout.end": "2026-03-20",
        select: SELECT,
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

  it("compares only when the link compares and the grouping allows", async () => {
    const compared = {
      ...MARCH,
      display: ["colors", "compare"] as ("colors" | "compare")[],
      layout: "totals",
      select: SELECT,
    } as const;

    const comparable = await plan(compared, {
      grouping: [{ field: "weekday" }],
    });
    const ruledOut = await plan(compared);

    expect(comparable?.query.extras).toMatchObject({ compareToPrevious: true });
    expect(ruledOut?.query.extras).toMatchObject({
      compareToPrevious: false,
    });
  });

  it("reads by the filter as the API's input and the sorts it orders, none by a metric", async () => {
    const filter = toEventFilterInput(EMPTY_EVENT_FILTER);
    const search: CalendarSearch = {
      ...MARCH,
      layout: "calendar-month",
      sort: [
        { field: "name", order: "ASCENDING" },
        { field: "events", order: "DESCENDING" },
      ],
    };
    const planned = await plan(search, { filter });

    expect(planned?.query.filter).toStrictEqual(filter);
    expect(planned?.query.sort).toHaveLength(1);
  });

  it.each(["calendar-week", "calendar-day"] as const)(
    "reads the %s's tree by the calendar's query, to the last page",
    async (layout) => {
      const planned = await plan({ ...MARCH, layout });

      expect(planned?.query).toStrictEqual(
        toCalendarInputQuery({
          anchor: ANCHOR,
          groupableParents: undefined,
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
  ] as const)("reads no tree for the %s without a grouping", async (layout) => {
    await expect(
      plan({ ...MARCH, layout }, { grouping: [] }),
    ).resolves.toBeNull();
  });

  describe("the open groups", () => {
    const OPEN = ["/0:2026", "2026-03-04/0:2026/1:2026-03"];

    it("holds the groups open on a day for the month alone, which draws them there", async () => {
      const month = await plan({
        ...MARCH,
        layout: "calendar-month",
        open: OPEN,
      });
      const table = await plan({ ...MARCH, layout: "table", open: OPEN });
      const timeline = await plan({ ...MARCH, layout: "timeline", open: OPEN });

      expect(month?.options.open).toStrictEqual([
        "/0:2026",
        "/0:2026/1:2026-03",
      ]);
      expect(table?.options.open).toStrictEqual(["/0:2026"]);
      expect(timeline?.options.open).toStrictEqual(["/0:2026"]);
    });

    it.each(["calendar-week", "calendar-day"] as const)(
      "holds for the %s the groups open in an all-day column, and none open only in an hour-grid block",
      async (layout) => {
        const planned = await plan({
          ...MARCH,
          layout,
          open: ["a2026-03-15/0:2026", "2026-03-04/0:2025", "b1/0:2024"],
        });

        expect(planned?.options.open).toStrictEqual(["/0:2026"]);
      },
    );

    it("leaves out a group whose parent the link does not hold open, which the page never seeds", async () => {
      const planned = await plan({
        ...MARCH,
        layout: "calendar-month",
        open: ["/0:2026/1:2026-03"],
      });

      expect(planned?.options.open).toStrictEqual([]);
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
          page: { count: 1, limit: 1000, page: 1, total: 1 },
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
        [{ days: { byKey: new Map(), pages: [] }, spans }],
        [counted(2), counted(0)].map((answer) => answer.groupPage?.nodes ?? []),
      );

      expect(node.spanCounts).toStrictEqual([0, 2]);
    });
  });
});
