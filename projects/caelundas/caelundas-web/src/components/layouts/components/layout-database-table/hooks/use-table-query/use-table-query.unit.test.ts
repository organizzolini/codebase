import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  toEventFilterInput,
  toEventGroupingInput,
} from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";

import { useTableQuery } from "./use-table-query";

const PROPERTIES = {
  anchor: new Date("2026-03-01T12:00:00.000Z"),
  events: [],
  facets: [],
  grouping: [],
  onNavigationChange: () => {},
  timeZone: "UTC",
};

describe(useTableQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableQuery(PROPERTIES, []));

    expect(result.current).toStrictEqual({
      query: {
        days: ["2026-03-01", "2026-03-31"],
        disabled: true,
        extras: { columns: [] },
        filter: toEventFilterInput(undefined),
        grouping: toEventGroupingInput([]),
        page: 1,
        pageSize: 100,
        select: { columns: ["name", "start", "end"], tags: [] },
        sort: undefined,
      },
    });
  });

  it("reads the days of the range, and nothing when the table is not grouped", () => {
    const { result } = renderHook(() => useTableQuery(PROPERTIES, []));

    expect(result.current.query).toMatchObject({
      days: ["2026-03-01", "2026-03-31"],
      disabled: true,
    });
  });

  it("reads a grouped table with the ids of its columns", () => {
    const { result } = renderHook(() =>
      useTableQuery({ ...PROPERTIES, grouping: [{ field: "year" }] }, [
        { id: "group", kind: "group", label: "Group" },
      ]),
    );

    expect(result.current.query).toMatchObject({
      disabled: false,
      extras: { columns: ["group"] },
    });
  });

  it("selects every tag when colors are on, and only the tags a column shows when they are off", () => {
    const grouped = { ...PROPERTIES, grouping: [{ field: "year" }] };
    const { result: colored } = renderHook(() =>
      useTableQuery({ ...grouped, colorOf: () => "red" }, []),
    );
    const { result: plain } = renderHook(() => useTableQuery(grouped, []));

    expect(colored.current.query.select).toStrictEqual({
      columns: ["name", "start", "end"],
    });
    expect(plain.current.query.select).toStrictEqual({
      columns: ["name", "start", "end"],
      tags: [],
    });
  });

  it("reads the page the link asks for, and a page of the default size without one", () => {
    const { result: asked } = renderHook(() =>
      useTableQuery({ ...PROPERTIES, pageQuery: { limit: 50, page: 2 } }, []),
    );
    const { result: unasked } = renderHook(() => useTableQuery(PROPERTIES, []));

    expect(asked.current.query).toMatchObject({ page: 2, pageSize: 50 });
    expect(unasked.current.query).toMatchObject({ page: 1, pageSize: 100 });
  });
});
