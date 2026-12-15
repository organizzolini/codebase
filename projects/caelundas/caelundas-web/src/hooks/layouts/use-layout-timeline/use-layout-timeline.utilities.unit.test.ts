import { describe, expect, it } from "vitest";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { toTimelineQuery } from "./use-layout-timeline.utilities";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");

describe(toTimelineQuery, () => {
  it("asks for the whole query", () => {
    expect(
      toTimelineQuery({
        anchor: ANCHOR,
        grouping: [{ field: "year" }],
        scale: "month",
      }),
    ).toStrictEqual({
      days: ["2026-02-28", "2026-04-01"],
      disabled: false,
      extras: undefined,
      filter: toEventFilterInput(undefined),
      grouping: toEventGroupingInput([{ field: "year" }]),
      page: 1,
      pageSize: 500,
      select: undefined,
      sort: undefined,
    });
  });

  it("reads the days around the month the timeline shows", () => {
    const query = toTimelineQuery({
      anchor: ANCHOR,
      grouping: [{ field: "year" }],
      scale: "month",
    });

    expect(query.days).toStrictEqual(["2026-02-28", "2026-04-01"]);
  });

  it("reads the days around the day, week and year of the other scales", () => {
    const days = (scale: "day" | "week" | "year"): unknown =>
      toTimelineQuery({
        anchor: ANCHOR,
        grouping: [{ field: "year" }],
        scale,
      }).days;

    expect(days("day")).toStrictEqual(["2026-03-03", "2026-03-05"]);
    expect(days("week")).toStrictEqual(["2026-02-28", "2026-03-08"]);
    expect(days("year")).toStrictEqual(["2025-12-31", "2027-01-01"]);
  });

  it("reads no counts or selection, and as many rows a page as a calendar's", () => {
    const query = toTimelineQuery({
      anchor: ANCHOR,
      grouping: [{ field: "year" }],
      scale: "month",
    });

    expect(query.extras).toBeUndefined();
    expect(query.select).toBeUndefined();
    expect(query.pageSize).toBe(500);
  });

  it("reads nothing without a grouping", () => {
    expect(
      toTimelineQuery({ anchor: ANCHOR, grouping: [], scale: "month" })
        .disabled,
    ).toBe(true);
  });

  it("leaves a metric sort out, which the API rejects on groups", () => {
    const query = toTimelineQuery({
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
