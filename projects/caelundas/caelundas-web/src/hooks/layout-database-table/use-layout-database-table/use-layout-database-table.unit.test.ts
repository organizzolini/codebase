import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { useLayoutOpen } from "../../layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useGroupLevels } from "../../query-data/use-group-levels/use-group-levels";
import { useTableColumns } from "../../query/use-group-query/hooks/use-table-columns/use-table-columns";
import { useTableRows } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows";
import { useTableQuery } from "../use-table-query/use-table-query";

import { useLayoutDatabaseTable } from "./use-layout-database-table";

import type { TableLayoutProperties } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { LoadedGroup } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseLayoutDatabaseTableData,
  UseLayoutDatabaseTableOptions,
} from "./use-layout-database-table.types";

const { LEVELS } = vi.hoisted(() => ({
  LEVELS: {
    error: null,
    expandAll: vi.fn(),
    groups: [],
    isLoading: false,
    loadMore: vi.fn(),
    loadMoreEvents: vi.fn(),
    pages: new Map(),
    retry: vi.fn(),
  },
}));

vi.mock(import("../../query-data/use-group-levels/use-group-levels"), () => ({
  useGroupLevels: vi.fn(() => LEVELS),
}));

/**
 * The table's hook with its rows, given what its component reads for it.
 */
function useTable(
  properties: UseLayoutDatabaseTableOptions,
): ReturnType<typeof useLayoutDatabaseTable> & ReturnType<typeof useTableRows> {
  const parts = useTableParts(properties);

  return {
    ...parts.tableRows,
    ...useLayoutDatabaseTable(properties, parts),
  };
}

/**
 * What the table's component reads and hands its hook, in its order.
 */
function useTableParts(
  properties: UseLayoutDatabaseTableOptions,
): UseLayoutDatabaseTableData {
  const columns = useTableColumns(properties);
  const open = useLayoutOpen();
  const { query } = useTableQuery(properties, columns);
  const levels = useGroupLevels(query, open.state.expanded, open.prune);

  return { columns, tableRows: useTableRows(properties, { levels, open }) };
}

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
): ReturnType<typeof renderHook<ReturnType<typeof useTable>, unknown>> {
  return renderHook(() =>
    useTable({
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

describe(useLayoutDatabaseTable, () => {
  it("returns its result", () => {
    const options = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [],
      onNavigationChange: () => {},
      timeZone: "UTC",
    };
    const { result } = renderHook(() =>
      useLayoutDatabaseTable(options, useTableParts(options)),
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

  it("keeps its colors and toolbar navigation across a rerender", () => {
    const onNavigationChange = vi.fn();
    const groupColors = new Map([["a", "#ff0000"]]);
    const grouping = [{ field: "tag:type" }];
    const anchor = new Date("2026-03-01T12:00:00.000Z");
    const { rerender, result } = renderHook(() =>
      useTable({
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

    expect(result.current.nodeColors).toBe(first.nodeColors);
    expect(result.current.rows).toBe(first.rows);
    expect(onNavigationChange).toHaveBeenCalledTimes(1);
  });

  it("tints the groups beneath a top group, closed or open, from its color", () => {
    const loaded = (
      id: string,
      children: LoadedGroup[] | null,
    ): LoadedGroup => ({
      children,
      count: 1,
      events: null,
      hasChildren: children !== null,
      id,
      key: id,
      label: id,
      level: children === null ? 1 : 0,
    });

    LEVELS.groups = [loaded("Aspect", [loaded("Sun", null)])] as never;

    try {
      const { result } = renderTable({
        groupColors: new Map([["Aspect", "#ff0000"]]),
        grouping: [{ field: "tag:type" }, { field: "tag:body" }],
      });

      expect(result.current.nodeColors?.get("Aspect")).toBe("#ff0000");
      expect(result.current.nodeColors?.get("Sun")).toStrictEqual(
        expect.any(String),
      );
    } finally {
      LEVELS.groups = [] as never;
    }
  });

  it("numbers an ungrouped table and lists a row for each event", () => {
    const { result } = renderTable();

    expect(result.current.columns[0]?.kind).toBe("number");
    expect(result.current.rows).toHaveLength(2);
  });

  it("leads a grouped table with the group column", () => {
    const { result } = renderTable({
      grouping: [{ field: "tag:type" }],
    });

    expect(result.current.columns[0]?.kind).toBe("group");
  });

  it("picks the columns the link names after the first", () => {
    const { result } = renderTable({ columns: ["name", "end"] });

    expect(result.current.columns.map((column) => column.id)).toStrictEqual([
      "number",
      "name",
      "end",
    ]);
  });

  it("sizes the table to its columns", () => {
    const { result } = renderTable();

    expect(result.current.tableStyle.width).toMatch(/^max\(100%, \d+rem\)$/u);
  });

  it("titles the days it lists to the toolbar", () => {
    const onNavigationChange = vi.fn();

    renderTable({ onNavigationChange });

    expect(onNavigationChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
