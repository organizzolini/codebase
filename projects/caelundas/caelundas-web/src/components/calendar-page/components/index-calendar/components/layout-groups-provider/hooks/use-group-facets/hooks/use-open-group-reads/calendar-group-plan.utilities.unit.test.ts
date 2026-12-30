import { describe, expect, it } from "vitest";

import {
  dateRule,
  monthRule,
} from "../../../../../../../../../../../testing/event-filters";
import { CATALOG } from "../../../../../../../../../../../testing/metrics/metric-catalog";
import { chooseMetrics } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities";
import { resolveTreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.utilities";
import { parseCalendarDate } from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { toEventFilterInput } from "../../calendar-events-api.utilities";

import { planGroupTree } from "./calendar-group-plan.utilities";

import type { FacetsGrouping } from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

const ANCHOR = parseCalendarDate("2026-03-15", new Date());
const GROUPING = { facets: ["year", "month"] };
const MARCH = { filter: [dateRule("2026-03-15")] } as const;
const METRICS = ["unique-names", "duration"];
// The link names the duration metric in full; `duration` is the column.
const SELECT = ["unique-names", "total-duration"];

/** The tree a load plans for a link: the metrics chosen from the catalog for a metric layout, its inputs, then the plan. */
function plan(
  search: CalendarSearch,
  context: Readonly<{
    filter?: ReturnType<typeof toEventFilterInput>;
    grouping?: FacetsGrouping;
  }> = {},
): ReturnType<typeof planGroupTree> {
  const chosen = chooseMetrics(CATALOG, {
    layout: search.layout,
    selecting: search.selecting,
    sort: search.sorting?.facets ?? [],
  });
  const inputs = resolveTreeInputs(search, {
    anchor: ANCHOR,
    catalog: CATALOG,
    chosen,
    filter: context.filter ?? null,
    grouping: context.grouping ?? GROUPING,
    valuedAttributes: [],
  });

  return planGroupTree(search, inputs);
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
      grouping: { facets: ["weekday"] },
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
        facets: [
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
      expect(planned?.options).toStrictEqual({ isEveryPage: true });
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
    expect(plan({ ...MARCH, layout }, { grouping: { facets: [] } })).toBeNull();
  });
});
