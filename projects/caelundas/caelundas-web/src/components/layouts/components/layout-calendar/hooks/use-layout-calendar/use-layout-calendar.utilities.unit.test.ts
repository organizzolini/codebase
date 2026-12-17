import { describe, expect, it } from "vitest";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";

import { toCalendarQuery } from "./use-layout-calendar.utilities";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const GROUPING = [{ field: "year" }];

describe(toCalendarQuery, () => {
  it("asks for the whole query, grouped by the month's grouping", () => {
    expect(
      toCalendarQuery({ anchor: ANCHOR, grouping: GROUPING, layout: "month" }),
    ).toStrictEqual({
      days: ["2026-02-21", "2026-04-15"],
      disabled: false,
      extras: { days: true },
      filter: toEventFilterInput(undefined),
      grouping: toEventGroupingInput(GROUPING),
      page: 1,
      pageSize: 500,
      select: undefined,
      sort: undefined,
    });
  });

  it("reads the days around the month, week and day the calendar shows", () => {
    const days = (layout: "day" | "month" | "week"): unknown =>
      toCalendarQuery({ anchor: ANCHOR, grouping: GROUPING, layout }).days;

    expect(days("month")).toStrictEqual(["2026-02-21", "2026-04-15"]);
    expect(days("week")).toStrictEqual(["2026-02-28", "2026-03-08"]);
    expect(days("day")).toStrictEqual(["2026-03-03", "2026-03-05"]);
  });

  it("counts each group's events on every day, and reads no selection, in pages as large as a calendar's", () => {
    const query = toCalendarQuery({
      anchor: ANCHOR,
      grouping: GROUPING,
      layout: "month",
    });

    expect(query.extras).toStrictEqual({ days: true });
    expect(query.select).toBeUndefined();
    expect(query.pageSize).toBe(500);
  });

  it("reads nothing without a grouping", () => {
    expect(
      toCalendarQuery({ anchor: ANCHOR, grouping: [], layout: "month" })
        .disabled,
    ).toBe(true);
  });

  it("leaves a metric sort out, which the API rejects on groups", () => {
    const query = toCalendarQuery({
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
