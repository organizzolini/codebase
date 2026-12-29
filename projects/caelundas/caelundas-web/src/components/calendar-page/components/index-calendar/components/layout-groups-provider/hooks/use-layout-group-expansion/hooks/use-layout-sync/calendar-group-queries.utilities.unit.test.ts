import { describe, expect, it } from "vitest";

import { filterRule } from "../../../../../../../../../../../testing/event-filters";
import { toSpanningFilter } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { GROUP_COLUMN } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { toEventFilterInput } from "../../../use-group-levels/calendar-events-api.utilities";

import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "./calendar-group-queries.utilities";

import type { ToTableQueryOptions } from "./calendar-group-queries.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const GROUPING = { levels: ["year"] };
const METRIC_OPTIONS = {
  compare: false,
  days: ["2026-03-01", "2026-03-31"],
  filter: null,
  grouping: { levels: ["year", "month"] },
  readMetrics: ["events", "duration"],
  sort: undefined,
} as const;
const NAME_COLUMN = {
  icon: "text",
  id: "name",
  kind: "name",
  label: "Name",
} as const;
const TABLE_OPTIONS: ToTableQueryOptions = {
  anchor: new Date("2026-03-15T12:00:00.000Z"),
  grouping: { levels: ["year"] },
  hasColors: true,
  shown: [GROUP_COLUMN, NAME_COLUMN],
};

// The grid of March, its first cell to its last, and its weeks.
const MARCH_SPANS = [
  { first: "2026-03-01", last: "2026-04-04" },
  { first: "2026-03-01", last: "2026-03-07" },
  { first: "2026-03-08", last: "2026-03-14" },
  { first: "2026-03-15", last: "2026-03-21" },
  { first: "2026-03-22", last: "2026-03-28" },
  { first: "2026-03-29", last: "2026-04-04" },
];

describe("calendar group queries utilities", () => {
  describe(toCalendarInputQuery, () => {
    it("asks for the whole query, grouped by the month's grouping", () => {
      expect(
        toCalendarInputQuery({
          anchor: ANCHOR,
          grouping: GROUPING,
          layout: "calendar-month",
        }),
      ).toStrictEqual({
        days: ["2026-02-21", "2026-04-15"],
        extras: {
          periods: { by: "day", first: "2026-02-21", last: "2026-04-15" },
          spans: MARCH_SPANS,
        },
        filter: null,
        grouping: GROUPING,
        page: 1,
        pageSize: 500,
        select: undefined,
        sort: undefined,
      });
    });

    it("reads the days around the month, and the week's and day's own days alone", () => {
      const days = (
        layout: "calendar-day" | "calendar-month" | "calendar-week",
      ): unknown =>
        toCalendarInputQuery({ anchor: ANCHOR, grouping: GROUPING, layout })
          .days;

      expect(days("calendar-month")).toStrictEqual([
        "2026-02-21",
        "2026-04-15",
      ]);
      // A day around them holds nothing their all-day columns count.
      expect(days("calendar-week")).toStrictEqual(["2026-03-01", "2026-03-07"]);
      expect(days("calendar-day")).toStrictEqual(["2026-03-04", "2026-03-04"]);
    });

    it("counts the year's events in each month, and through the year, its halves and its quarters", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "calendar-year",
      });

      expect(query.days).toStrictEqual(["2026-01-01", "2026-12-31"]);
      expect(query.extras).toStrictEqual({
        periods: { by: "month", first: "2026-01", last: "2026-12" },
        spans: [
          { first: "2026-01-01", last: "2026-12-31" },
          { first: "2026-01-01", last: "2026-06-30" },
          { first: "2026-01-01", last: "2026-03-31" },
          { first: "2026-04-01", last: "2026-06-30" },
          { first: "2026-07-01", last: "2026-12-31" },
          { first: "2026-07-01", last: "2026-09-30" },
          { first: "2026-10-01", last: "2026-12-31" },
        ],
      });
      expect(query.leaf).toBeUndefined();
    });

    it("counts the week's events running through each day, from the day before to the day after, and no day's events", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "calendar-week",
      });

      expect(query.grouping).toStrictEqual(GROUPING);
      expect(query.extras).toStrictEqual({
        spans: [
          { first: "2026-02-28", last: "2026-03-02" },
          { first: "2026-03-01", last: "2026-03-03" },
          { first: "2026-03-02", last: "2026-03-04" },
          { first: "2026-03-03", last: "2026-03-05" },
          { first: "2026-03-04", last: "2026-03-06" },
          { first: "2026-03-05", last: "2026-03-07" },
          { first: "2026-03-06", last: "2026-03-08" },
          // The whole week, for the All week row.
          { first: "2026-02-28", last: "2026-03-08" },
        ],
      });
      // Its open groups read by the days' spans alone, which hold the week's events too.
      expect(query.leaf?.filter).toStrictEqual({
        and: [
          toSpanningFilter([
            ["2026-02-28", "2026-03-02"],
            ["2026-03-01", "2026-03-03"],
            ["2026-03-02", "2026-03-04"],
            ["2026-03-03", "2026-03-05"],
            ["2026-03-04", "2026-03-06"],
            ["2026-03-05", "2026-03-07"],
            ["2026-03-06", "2026-03-08"],
          ]),
        ],
      });
    });

    it("counts the day's events running through it", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "calendar-day",
      });

      expect(query.grouping).toStrictEqual(GROUPING);
      expect(query.extras).toStrictEqual({
        spans: [{ first: "2026-03-03", last: "2026-03-05" }],
      });
      // Its open groups read the events that overlap both ends of that span.
      expect(query.leaf?.filter).toStrictEqual({
        and: [toSpanningFilter([["2026-03-03", "2026-03-05"]])],
      });
    });

    it("counts each group's events on every day, and reads no selection, in pages as large as a calendar's", () => {
      const query = toCalendarInputQuery({
        anchor: ANCHOR,
        grouping: GROUPING,
        layout: "calendar-month",
      });

      expect(query.extras).toStrictEqual({
        periods: { by: "day", first: "2026-02-21", last: "2026-04-15" },
        spans: MARCH_SPANS,
      });
      // Its open groups read the events of the days, which its cells list.
      expect(query.leaf).toBeUndefined();
      expect(query.select).toBeUndefined();
      expect(query.pageSize).toBe(500);
    });
  });

  describe(toMetricInputQuery, () => {
    it("asks for the whole query", () => {
      expect(toMetricInputQuery(METRIC_OPTIONS)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { compareToPrevious: false, metrics: ["events", "duration"] },
        filter: null,
        grouping: METRIC_OPTIONS.grouping,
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
        grouping: { levels: ["year", "month"] },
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

    it("reads pages as large as a calendar's, so no group of a level is cut off", () => {
      expect(toMetricInputQuery(METRIC_OPTIONS).pageSize).toBe(500);
    });
  });

  describe(toTableQuery, () => {
    it("reads the days of the range, the grouping, and the ids of the columns the table counts", () => {
      expect(toTableQuery(TABLE_OPTIONS)).toStrictEqual({
        days: ["2026-03-01", "2026-03-31"],
        extras: { columns: ["group", NAME_COLUMN.id] },
        filter: toEventFilterInput(undefined),
        grouping: { levels: ["year"] },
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
        toTableQuery({ ...TABLE_OPTIONS, pageQuery: { page: 3, size: 25 } }),
      ).toMatchObject({
        page: 3,
        pageSize: 25,
      });
    });

    it("selects the columns the link names, and every attribute when the events are colored", () => {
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
      ).toStrictEqual({ attributes: [], columns: ["name", "duration"] });
    });

    it("reads by the filter as the API's input, and the sort it is given", () => {
      const filter = [filterRule("attribute-body", "IS", ["attribute-venus"])];
      const query = toTableQuery({
        ...TABLE_OPTIONS,
        filter: toEventFilterInput(filter),
        sort: [{ field: "name", order: "ASCENDING" }],
      });

      expect(query.filter).toStrictEqual(toEventFilterInput(filter));
      expect(query.sort).toStrictEqual([{ field: "name", order: "ASCENDING" }]);
    });
  });

  describe(toTimelineInputQuery, () => {
    it("asks for the whole query", () => {
      expect(
        toTimelineInputQuery({
          anchor: ANCHOR,
          grouping: { levels: ["year"] },
          scale: "month",
        }),
      ).toStrictEqual({
        days: ["2026-02-28", "2026-04-01"],
        extras: undefined,
        filter: null,
        grouping: { levels: ["year"] },
        page: 1,
        pageSize: 500,
        select: undefined,
        sort: undefined,
      });
    });

    it("reads the days around the month the timeline shows", () => {
      const query = toTimelineInputQuery({
        anchor: ANCHOR,
        grouping: { levels: ["year"] },
        scale: "month",
      });

      expect(query.days).toStrictEqual(["2026-02-28", "2026-04-01"]);
    });

    it("reads the days around the day, week and year of the other scales", () => {
      const days = (scale: "day" | "week" | "year"): unknown =>
        toTimelineInputQuery({
          anchor: ANCHOR,
          grouping: { levels: ["year"] },
          scale,
        }).days;

      expect(days("day")).toStrictEqual(["2026-03-03", "2026-03-05"]);
      expect(days("week")).toStrictEqual(["2026-02-28", "2026-03-08"]);
      expect(days("year")).toStrictEqual(["2025-12-31", "2027-01-01"]);
    });

    it("reads no counts or selection, and as many rows a page as a calendar's", () => {
      const query = toTimelineInputQuery({
        anchor: ANCHOR,
        grouping: { levels: ["year"] },
        scale: "month",
      });

      expect(query.extras).toBeUndefined();
      expect(query.select).toBeUndefined();
      expect(query.pageSize).toBe(500);
    });
  });
});
