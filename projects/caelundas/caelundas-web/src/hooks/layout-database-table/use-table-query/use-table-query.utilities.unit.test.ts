import { describe, expect, it } from "vitest";

import {
  BASE_COLUMNS,
  GROUP_COLUMN,
  NUMBER_COLUMN,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { toTableQuery } from "./use-table-query.utilities";

import type { ToTableQueryOptions } from "./use-table-query.types";

const NAME_COLUMN = BASE_COLUMNS[0];
const OPTIONS: ToTableQueryOptions = {
  anchor: new Date("2026-03-15T12:00:00.000Z"),
  grouping: [{ field: "year" }],
  hasColors: true,
  shown: [GROUP_COLUMN, ...BASE_COLUMNS.slice(0, 1)],
};

describe(toTableQuery, () => {
  it("reads the days of the range, the grouping, and the ids of the columns the table counts", () => {
    expect(toTableQuery(OPTIONS)).toStrictEqual({
      days: ["2026-03-01", "2026-03-31"],
      disabled: false,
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
      toTableQuery({ ...OPTIONS, lastDay: "2026-03-20" }).days,
    ).toStrictEqual(["2026-03-15", "2026-03-20"]);
  });

  it("reads the page and the rows the link asks for, in groups and events alike", () => {
    expect(
      toTableQuery({ ...OPTIONS, pageQuery: { limit: 25, page: 3 } }),
    ).toMatchObject({ page: 3, pageSize: 25 });
  });

  it("selects the columns the link names, and every tag when the events are colored", () => {
    expect(
      toTableQuery({ ...OPTIONS, columnIds: ["name", "duration"] }).select,
    ).toStrictEqual({ columns: ["name", "duration"] });
    expect(
      toTableQuery({
        ...OPTIONS,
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
      ...OPTIONS,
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

  it("reads no groups for a table that is not grouped, whose events it lists itself", () => {
    expect(
      toTableQuery({ ...OPTIONS, grouping: [], shown: [NUMBER_COLUMN] }),
    ).toMatchObject({ disabled: true, extras: { columns: ["number"] } });
  });
});
