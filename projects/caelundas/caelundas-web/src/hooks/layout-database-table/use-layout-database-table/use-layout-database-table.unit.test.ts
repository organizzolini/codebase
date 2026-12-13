import { renderHook } from "@testing-library/react";
import { useMemo } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { useTableRows } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows";

import { useLayoutDatabaseTable } from "./use-layout-database-table";

import type { TableLayoutProperties } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableRowsResult } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.types";
import type { UseLayoutDatabaseTableResult } from "./use-layout-database-table.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENTS: CalendarEventRecord[] = ["a", "b"].map((id) => ({
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id,
  name: `Event ${id}`,
  note: "",
  start: AT,
  tags: [],
  timezone: "UTC",
}));
const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
    ],
  }),
];

function renderTable(
  properties: Partial<TableLayoutProperties> = {},
): ReturnType<typeof renderHook<ReturnType<typeof useTableWith>, unknown>> {
  return renderHook(() =>
    useTableWith({
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [],
      onNavigationChange: () => {},
      timeZone: "UTC",
      ...properties,
    }),
  );
}

/**
 * The table's hook given the fields and rows its component hands it.
 */
function useTableWith(properties: TableLayoutProperties): {
  table: UseLayoutDatabaseTableResult;
  tableRows: UseTableRowsResult;
} {
  const fields = useMemo(
    () => createEventGroupFields(properties.facets),
    [properties.facets],
  );
  const tableRows = useTableRows({ ...properties, fields, sort: undefined });
  const table = useLayoutDatabaseTable({ ...properties, fields, tableRows });

  return { table, tableRows };
}

describe(useLayoutDatabaseTable, () => {
  it("returns its result", () => {
    const properties: TableLayoutProperties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [],
      onNavigationChange: () => {},
      timeZone: "UTC",
    };
    const fields = createEventGroupFields(properties.facets);
    const { result: rows } = renderHook(() =>
      useTableRows({ ...properties, fields, sort: undefined }),
    );
    const { result } = renderHook(() =>
      useLayoutDatabaseTable({
        ...properties,
        fields,
        tableRows: rows.current,
      }),
    );

    expect(result.current).toStrictEqual({
      bodyReference: { current: null },
      columns: expect.any(Array),
      headReference: { current: null },
      nodeColors: undefined,
      syncScroll: expect.any(Function),
      tableStyle: { width: expect.any(String) },
    });
  });

  it("returns its result beside the rows it was given", () => {
    const { result } = renderTable();

    expect(result.current.table).toStrictEqual({
      bodyReference: { current: null },
      columns: expect.any(Array),
      headReference: { current: null },
      nodeColors: undefined,
      syncScroll: expect.any(Function),
      tableStyle: { width: expect.any(String) },
    });
  });

  it("keeps its colors and toolbar navigation across a rerender", () => {
    const onNavigationChange = vi.fn();
    const groupColors = new Map([["a", "#ff0000"]]);
    const grouping = [{ field: "tag:type" }];
    const anchor = new Date("2026-03-01T12:00:00.000Z");
    const { rerender, result } = renderHook(() =>
      useTableWith({
        anchor,
        events: EVENTS,
        facets: FACETS,
        groupColors,
        grouping,
        onNavigationChange,
        timeZone: "UTC",
      }),
    );
    const first = result.current;

    rerender();

    expect(result.current.table.nodeColors).toBe(first.table.nodeColors);
    expect(result.current.tableRows.rows).toBe(first.tableRows.rows);
    expect(onNavigationChange).toHaveBeenCalledTimes(1);
  });

  it("numbers an ungrouped table and lists a row for each event", () => {
    const { result } = renderTable();

    expect(result.current.table.columns[0]?.kind).toBe("number");
    expect(result.current.tableRows.rows).toHaveLength(2);
  });

  it("leads a grouped table with the group column", () => {
    const { result } = renderTable({
      grouping: [{ field: "tag:type" }],
    });

    expect(result.current.table.columns[0]?.kind).toBe("group");
  });

  it("picks the columns the link names after the first", () => {
    const { result } = renderTable({ columns: ["name", "end"] });

    expect(
      result.current.table.columns.map((column) => column.id),
    ).toStrictEqual(["number", "name", "end"]);
  });

  it("sizes the table to its columns", () => {
    const { result } = renderTable();

    expect(result.current.table.tableStyle.width).toMatch(
      /^max\(100%, \d+rem\)$/u,
    );
  });

  it("titles the days it lists to the toolbar", () => {
    const onNavigationChange = vi.fn();

    renderTable({ onNavigationChange });

    expect(onNavigationChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
