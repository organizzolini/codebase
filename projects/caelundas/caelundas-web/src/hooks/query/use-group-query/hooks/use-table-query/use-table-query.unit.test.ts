import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
  it("reads the days of the range, and nothing when the table is not grouped", () => {
    const { result } = renderHook(() => useTableQuery(PROPERTIES, []));

    expect(result.current).toMatchObject({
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

    expect(result.current).toMatchObject({
      disabled: false,
      extras: { columns: ["group"] },
    });
  });
});
