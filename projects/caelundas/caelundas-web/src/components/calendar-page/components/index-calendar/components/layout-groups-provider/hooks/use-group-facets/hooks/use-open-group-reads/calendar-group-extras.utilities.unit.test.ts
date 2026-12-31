import { describe, expect, it } from "vitest";

import {
  applyCounts,
  countSpans,
  parseGroupPath,
  toCountCalls,
} from "./calendar-group-extras.utilities";

import type {
  CalendarGroupRead,
  GroupNodeRead,
  PeriodWindow,
} from "../../../../../../../../../calendar-frame/events-api.types";

/** A facet's read, whose groups are counted. */
const CALL = {
  metrics: ["events", "duration"],
  query: {
    filtering: {
      root: {
        and: [
          {
            condition: {
              field: "date",
              operator: "BETWEEN" as const,
              values: ["2026-01-01", "2026-12-31"],
            },
          },
        ],
      },
    },
    grouping: { facets: ["body"] },
    pagination: { page: 2, size: 100 },
    selecting: { attributes: ["name"] },
    sorting: { facets: [{ field: "name", order: "ASCENDING" as const }] },
  },
};

/** The filter that keeps what runs through both ends of a span. */
function through(first: string, last: string): object {
  return {
    and: [first, last].map((day) => ({
      condition: { field: "date", operator: "BETWEEN", values: [day, day] },
    })),
  };
}

/** A group to count, by its key. */
function toNode(key: null | string): GroupNodeRead {
  return {
    count: 5,
    events: null,
    hasChildren: false,
    id: `/0:${key ?? ""}`,
    key,
    label: key ?? "Other",
    level: 0,
  };
}

/** A count read's rows of one group: the periods its events start and end in, and how many. */
function toRows(
  key: null | string,
  rows: readonly (readonly [null | string, null | string, number])[],
): CalendarGroupRead[] {
  return rows.map(([start, end, value]) => ({
    key,
    label: key ?? "Other",
    periods: { end, start: start ?? "" },
    values: [{ metric: "events", previous: null, value }],
  }));
}

describe("calendar group extras utilities", () => {
  describe(applyCounts, () => {
    it("counts each group's days and spans from the one read by day, and nothing for a group it lacks", () => {
      const alpha = toNode("alpha");
      const beta = toNode("beta");
      const other = toNode(null);

      applyCounts(
        [alpha, beta, other],
        [
          [
            ...toRows("alpha", [["2026-03-01", "2026-03-03", 2]]),
            ...toRows(null, [["2026-03-02", "2026-03-02", 1]]),
          ],
        ],
        {
          periods: { by: "day", first: "2026-03-01", last: "2026-03-03" },
          spans: [{ first: "2026-03-01", last: "2026-03-03" }],
        },
      );

      expect(alpha.periodCounts).toStrictEqual([
        { count: 2, period: "2026-03-01" },
        { count: 2, period: "2026-03-02" },
        { count: 2, period: "2026-03-03" },
      ]);
      expect(alpha.spanCounts).toStrictEqual([2]);
      expect(beta.periodCounts).toStrictEqual([]);
      expect(beta.spanCounts).toStrictEqual([0]);
      expect(other.periodCounts).toStrictEqual([
        { count: 1, period: "2026-03-02" },
      ]);
    });

    it("counts months from the read by month and spans from the one by day", () => {
      const node = toNode("alpha");

      applyCounts(
        [node],
        [
          toRows("alpha", [["2026-01", "2026-02", 3]]),
          toRows("alpha", [["2025-12-30", "2026-04-02", 1]]),
        ],
        {
          periods: { by: "month", first: "2026-01", last: "2026-12" },
          spans: [{ first: "2026-01-01", last: "2026-03-31" }],
        },
      );

      expect(node.periodCounts).toStrictEqual([
        { count: 3, period: "2026-01" },
        { count: 3, period: "2026-02" },
      ]);
      expect(node.spanCounts).toStrictEqual([1]);
    });

    it("leaves a group as it is when nothing more is counted", () => {
      const node = toNode("alpha");

      applyCounts([node], [], undefined);

      expect(node).toStrictEqual(toNode("alpha"));
    });
  });

  describe("the periods a group runs in", () => {
    /** A group's counts over the window, from its rows. */
    const countPeriods = (
      rows: readonly CalendarGroupRead[],
      periods: PeriodWindow,
    ): GroupNodeRead["periodCounts"] => {
      const node = toNode("alpha");

      applyCounts([node], [rows], { periods });

      return node.periodCounts;
    };
    const window = {
      by: "day",
      first: "2026-03-10",
      last: "2026-03-14",
    } as const;

    it.each([
      [
        "an event inside one day",
        [["2026-03-11", "2026-03-11", 1]],
        [["2026-03-11", 1]],
      ],
      [
        "an event over several days",
        [["2026-03-11", "2026-03-13", 2]],
        [
          ["2026-03-11", 2],
          ["2026-03-12", 2],
          ["2026-03-13", 2],
        ],
      ],
      [
        "events that start one day and end on several",
        [
          ["2026-03-11", "2026-03-11", 1],
          ["2026-03-11", "2026-03-12", 1],
        ],
        [
          ["2026-03-11", 2],
          ["2026-03-12", 1],
        ],
      ],
      [
        "starts before the window and ends after it",
        [["2026-01-01", "2026-12-31", 1]],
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
          [null, "2026-03-11", 1],
          ["2026-03-13", null, 1],
        ],
        [
          ["2026-03-10", 1],
          ["2026-03-11", 1],
          ["2026-03-13", 1],
          ["2026-03-14", 1],
        ],
      ],
    ] as const)("counts %s on each day it runs", (_, rows, days) => {
      expect.hasAssertions();

      expect(countPeriods(toRows("alpha", rows), window)).toStrictEqual(
        days.map(([period, count]) => ({ count, period })),
      );
    });

    it("counts an event in every month it crosses, over a year's end and with an edge open", () => {
      const year = { by: "month", first: "2026-01", last: "2026-12" } as const;
      const rows = toRows("alpha", [
        ["2025-12", "2026-02", 2],
        ["2026-11", "2027-01", 1],
        ["2026-12", null, 1],
      ]);

      expect(countPeriods(rows, year)).toStrictEqual([
        { count: 2, period: "2026-01" },
        { count: 2, period: "2026-02" },
        { count: 1, period: "2026-11" },
        { count: 2, period: "2026-12" },
      ]);
    });
  });

  describe(countSpans, () => {
    it("counts the events on both ends of each span, in the order asked, an open edge past every day", () => {
      const rows = toRows("alpha", [
        ["2026-03-01", "2026-03-04", 1],
        ["2026-03-02", "2026-03-03", 2],
        [null, "2026-03-03", 4],
        ["2026-03-02", null, 8],
      ]);

      expect(
        countSpans(rows, [
          { first: "2026-03-01", last: "2026-03-03" },
          { first: "2026-03-02", last: "2026-03-04" },
          { first: "2026-03-05", last: "2026-03-06" },
        ]),
      ).toStrictEqual([5, 9, 8]);
    });
  });

  describe(parseGroupPath, () => {
    it("parses empty, single, Other, and nested group ids into open-group steps", () => {
      expect(parseGroupPath("")).toStrictEqual([]);
      expect(parseGroupPath("/0:body-mars")).toStrictEqual([
        { key: "body-mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:simple-aspect-conjunction/1:body-mars"),
      ).toStrictEqual([
        { key: "simple-aspect-conjunction" },
        { key: "body-mars" },
      ]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(toCountCalls, () => {
    const YEAR = [
      { first: "2026-01-01", last: "2026-12-31" },
      { first: "2026-01-01", last: "2026-03-31" },
      { first: "2026-04-01", last: "2026-06-30" },
    ];

    it("asks nothing for a facet that counts no days or spans", () => {
      expect(toCountCalls(CALL, { metrics: ["events"] })).toStrictEqual([]);
      expect(toCountCalls(CALL, undefined)).toStrictEqual([]);
    });

    it("asks one read by start and end day for a month's days and spans, over the same filter", () => {
      expect(
        toCountCalls(CALL, {
          periods: { by: "day", first: "2026-03-01", last: "2026-03-31" },
          spans: [{ first: "2026-03-01", last: "2026-03-31" }],
        }),
      ).toStrictEqual([
        {
          metrics: ["events"],
          query: {
            filtering: CALL.query.filtering,
            grouping: { facets: ["body", "day", "end-day"] },
            pagination: { page: 2, size: 100 },
          },
        },
      ]);
    });

    it("asks a year's months apart from its spans, and keeps to what runs through the narrowest of them", () => {
      const calls = toCountCalls(CALL, {
        periods: { by: "month", first: "2026-01", last: "2026-12" },
        spans: YEAR,
      });

      expect(calls.map(({ query }) => query.grouping?.facets)).toStrictEqual([
        ["body", "month", "end-month"],
        ["body", "day", "end-day"],
      ]);
      expect(calls[0]?.query.filtering).toStrictEqual(CALL.query.filtering);
      expect(calls[1]?.query.filtering).toStrictEqual({
        root: {
          and: [
            ...CALL.query.filtering.root.and,
            {
              or: [
                through("2026-01-01", "2026-03-31"),
                through("2026-04-01", "2026-06-30"),
              ],
            },
          ],
        },
      });
    });
  });
});
