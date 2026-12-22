import { describe, expect, it } from "vitest";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../../../../../../../calendar-frame/events-api.utilities";
import { toSpanningFilter } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import {
  BASE_COLUMNS,
  GROUP_COLUMN,
} from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";

import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "./calendar-group-queries.utilities";

import type { ToTableQueryOptions } from "./calendar-group-queries.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const GROUPING = [{ field: "year" }];
const METRIC_OPTIONS = {
  compare: false,
  days: ["2026-03-01", "2026-03-31"],
  filter: null,
  grouping: [{ field: "year" }, { field: "month" }],
  readMetrics: ["events", "duration"],
  sort: undefined,
} as const;
const NAME_COLUMN = BASE_COLUMNS[0];
const TABLE_OPTIONS: ToTableQueryOptions = {
  anchor: new Date("2026-03-15T12:00:00.000Z"),
  grouping: [{ field: "year" }],
  hasColors: true,
  shown: [GROUP_COLUMN, ...BASE_COLUMNS.slice(0, 1)],
};

// The month, its weeks, and the weeks and days that reach into April together with the month.
const MARCH_SPANS = [
  { first: "2026-03-01", last: "2026-03-31" },
  { first: "2026-03-01", last: "2026-03-07" },
  { first: "2026-03-08", last: "2026-03-14" },
  { first: "2026-03-15", last: "2026-03-21" },
  { first: "2026-03-22", last: "2026-03-28" },
  { first: "2026-03-29", last: "2026-04-04" },
  { first: "2026-03-01", last: "2026-04-04" },
  { first: "2026-03-01", last: "2026-04-01" },
  { first: "2026-03-01", last: "2026-04-02" },
  { first: "2026-03-01", last: "2026-04-03" },
];

describe("calendar group queries utilities", () => {
  describe(toCalendarInputQuery, () => {
    it("asks for the whole query, grouped by the month's grouping", () => {
      expect(
        toCalendarInputQuery({
          anchor: ANCHOR,
          grouping: GROUPING,
          layout: "month",
        }),
      ).toStrictEqual({
        days: ["2026-02-21", "2026-04-15"],
        extras: { days: true, spans: MARCH_SPANS },
        filter: null,
        grouping: toEventGroupingInput(GROUPING),
        page: 1,
        pageSize: 500,
        select: undefined,
        sort: undefined,
      });
    });

    it("reads the days around the month, and the week's and day's own days alone", () => {
      const days = (layout: "day" | "month" | "week"): unknown =>
        toCalendarInputQuery({ anchor: ANCHOR, grouping: GROUPING, layout })
          .days;

      expect(days("month")).toStrictEqual(["2026-02-21", "2026-04-15"]);
      // A day around them holds nothing their all-day columns count.
      expect(days("week")).toStrictEqual(["2026-03-01", "2026-03-07"]);
      expect(days("day")).toStrictEqual(["2026-03-04", "2026-03-04"]);
    });

    it("counts the week's events running through each day, from the day before to the day after, and no day's events", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "week",
      });

      expect(query.grouping).toStrictEqual(toEventGroupingInput(GROUPING));
      expect(query.extras).toStrictEqual({
        spans: [
          { first: "2026-02-28", last: "2026-03-02" },
          { first: "2026-03-01", last: "2026-03-03" },
          { first: "2026-03-02", last: "2026-03-04" },
          { first: "2026-03-03", last: "2026-03-05" },
          { first: "2026-03-04", last: "2026-03-06" },
          { first: "2026-03-05", last: "2026-03-07" },
          { first: "2026-03-06", last: "2026-03-08" },
        ],
      });
    });

    it("counts the day's events running through it", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "day",
      });

      expect(query.grouping).toStrictEqual(toEventGroupingInput(GROUPING));
      expect(query.extras).toStrictEqual({
        spans: [{ first: "2026-03-03", last: "2026-03-05" }],
      });
      // Its open groups read the events that overlap both ends of that span.
      expect(query.leaf?.filter).toStrictEqual(
        toSpanningFilter(null, [["2026-03-03", "2026-03-05"]]),
      );
    });

    it("counts each group's events on every day, and reads no selection, in pages as large as a calendar's", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "month",
      });

      expect(query.extras).toStrictEqual({ days: true, spans: MARCH_SPANS });
      // Its open groups read the events of the days, which its cells list.
      expect(query.leaf).toBeUndefined();
      expect(query.select).toBeUndefined();
      expect(query.pageSize).toBe(500);
    });

    it("leaves a metric sort out, which the API rejects on groups", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "week",
        sort: [
          { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
          { sortDirection: "DESC", sortKey: "NAME" },
        ],
      });

      expect(query.sort).toStrictEqual([
        { sortDirection: "DESC", sortKey: "NAME" },
      ]);
    });
  });

  describe(toMetricInputQuery, () => {
    it("asks for the whole query", () => {
      expect(toMetricInputQuery(METRIC_OPTIONS)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { compareToPrevious: false, metrics: ["events", "duration"] },
        filter: null,
        grouping: toEventGroupingInput(METRIC_OPTIONS.grouping),
        page: 1,
        pageSize: 500,
        select: undefined,
        sort: undefined,
      });
    });

    it("reads the days, grouping and metrics, with no events and no selection", () => {
      expect(toMetricInputQuery(METRIC_OPTIONS)).toMatchObject({
        days: ["2026-03-01", "2026-03-31"],
        extras: { compareToPrevious: false, metrics: ["events", "duration"] },
        grouping: { levels: [{ field: "year" }, { field: "month" }] },
        select: undefined,
      });
    });

    it("measures the period before when asked", () => {
      expect(
        toMetricInputQuery({ ...METRIC_OPTIONS, compare: true }).extras,
      ).toMatchObject({
        compareToPrevious: true,
      });
    });

    it("includes previews in extras only when preview keys are provided", () => {
      expect(
        toMetricInputQuery({
          ...METRIC_OPTIONS,
          previews: ["aspect", "body"],
        }).extras,
      ).toStrictEqual({
        compareToPrevious: false,
        metrics: ["events", "duration"],
        previews: ["aspect", "body"],
      });
      expect(
        toMetricInputQuery({ ...METRIC_OPTIONS, previews: [] }).extras,
      ).toStrictEqual({
        compareToPrevious: false,
        metrics: ["events", "duration"],
      });
      expect(
        toMetricInputQuery({
          ...METRIC_OPTIONS,
          groupableParents: ["aspect"],
          zeroIfEmpty: ["events", "duration"],
        }),
      ).toMatchObject({
        extras: {
          compareToPrevious: false,
          metrics: ["events", "duration"],
          zeroIfEmpty: ["events", "duration"],
        },
        groupableParents: ["aspect"],
      });
    });

    it("reads pages as large as a calendar's, so no group of a level is cut off", () => {
      expect(toMetricInputQuery(METRIC_OPTIONS).pageSize).toBe(500);
    });

    it("leaves a sort by a metric to the layout, sending the others to the API", () => {
      const query = toMetricInputQuery({
        ...METRIC_OPTIONS,
        sort: [
          { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
          { sortDirection: "ASC", sortKey: "NAME" },
        ],
      });

      expect(query.sort).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
      ]);
    });
  });

  describe(toTableQuery, () => {
    it("reads the days of the range, the grouping, and the ids of the columns the table counts", () => {
      expect(toTableQuery(TABLE_OPTIONS)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { columns: ["group", NAME_COLUMN?.id] },
        filter: toEventFilterInput(undefined),
        grouping: { levels: [{ field: "year" }] },
        page: 1,
        pageSize: 100,
        select: { columns: ["name", "start", "end"] },
        sort: undefined,
      });
    });

    it("reads through the last day the link names", () => {
      expect(
        toTableQuery({ ...TABLE_OPTIONS, lastDay: "2026-03-20" }).days,
      ).toStrictEqual(["2026-03-15", "2026-03-20"]);
    });

    it("reads the page and the rows the link asks for, in groups and events alike", () => {
      expect(
        toTableQuery({ ...TABLE_OPTIONS, pageQuery: { limit: 25, page: 3 } }),
      ).toMatchObject({ page: 3, pageSize: 25 });
    });

    it("selects the columns the link names, and every tag when the events are colored", () => {
      expect(
        toTableQuery({ ...TABLE_OPTIONS, columnIds: ["name", "duration"] })
          .select,
      ).toStrictEqual({ columns: ["name", "duration"] });
      expect(
        toTableQuery({
          ...TABLE_OPTIONS,
          columnIds: ["name", "duration"],
          hasColors: false,
        }).select,
      ).toStrictEqual({ columns: ["name", "duration"], tags: [] });
    });

    it("reads by the filter as the API's input, and the sorts it can order, none by a metric", () => {
      const filter = {
        combinator: "and" as const,
        id: "group",
        rules: [
          {
            id: "rule",
            operator: "is_any_of",
            path: ["tag:tag-body"],
            type: "rule" as const,
            value: ["tag-venus"],
          },
        ],
        type: "group" as const,
      };
      const query = toTableQuery({
        ...TABLE_OPTIONS,
        filter: toEventFilterInput(filter),
        sort: [
          { sortDirection: "ASC", sortKey: "NAME" },
          { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
        ],
      });

      expect(query.filter).toStrictEqual(toEventFilterInput(filter));
      expect(query.sort).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
      ]);
    });
  });

  describe(toTimelineInputQuery, () => {
    it("asks for the whole query", () => {
      expect(
        toTimelineInputQuery({
          anchor: ANCHOR,
          grouping: [{ field: "year" }],
          scale: "month",
        }),
      ).toStrictEqual({
        days: ["2026-02-28", "2026-04-01"],
        extras: undefined,
        filter: null,
        grouping: toEventGroupingInput([{ field: "year" }]),
        page: 1,
        pageSize: 500,
        select: undefined,
        sort: undefined,
      });
    });

    it("reads the days around the month the timeline shows", () => {
      const query = toTimelineInputQuery({
        anchor: ANCHOR,
        grouping: [{ field: "year" }],
        scale: "month",
      });

      expect(query.days).toStrictEqual(["2026-02-28", "2026-04-01"]);
    });

    it("reads the days around the day, week and year of the other scales", () => {
      const days = (scale: "day" | "week" | "year"): unknown =>
        toTimelineInputQuery({
          anchor: ANCHOR,
          grouping: [{ field: "year" }],
          scale,
        }).days;

      expect(days("day")).toStrictEqual(["2026-03-03", "2026-03-05"]);
      expect(days("week")).toStrictEqual(["2026-02-28", "2026-03-08"]);
      expect(days("year")).toStrictEqual(["2025-12-31", "2027-01-01"]);
    });

    it("reads no counts or selection, and as many rows a page as a calendar's", () => {
      const query = toTimelineInputQuery({
        anchor: ANCHOR,
        grouping: [{ field: "year" }],
        scale: "month",
      });

      expect(query.extras).toBeUndefined();
      expect(query.select).toBeUndefined();
      expect(query.pageSize).toBe(500);
    });

    it("leaves a metric sort out, which the API rejects on groups", () => {
      const query = toTimelineInputQuery({
        anchor: ANCHOR,
        grouping: [{ field: "year" }],
        scale: "month",
        sort: [
          { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
          { sortDirection: "DESC", sortKey: "NAME" },
        ],
      });

      expect(query.sort).toStrictEqual([
        { sortDirection: "DESC", sortKey: "NAME" },
      ]);
    });
  });
});
