import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { useLayoutOpen } from "../../layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { INITIAL_LAYOUT_GROUPS } from "../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useGroupLevels } from "../../query-data/use-group-levels/use-group-levels";
import { useTableColumns } from "../../query/use-group-query/hooks/use-table-columns/use-table-columns";
import { useTableQuery } from "../../query/use-group-query/hooks/use-table-query/use-table-query";

import { useLayoutDatabaseTable } from "./use-layout-database-table";

import type { LayoutDatabaseTableProperties } from "../../../components/layouts/layout-database-table/layout-database-table";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseLayoutDatabaseTableOptions } from "./use-layout-database-table.types";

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
 * The table's hook, given what its component reads for it.
 */
function useTable(
  properties: UseLayoutDatabaseTableOptions,
): ReturnType<typeof useLayoutDatabaseTable> {
  const columns = useTableColumns(properties);
  const open = useLayoutOpen();
  const query = useTableQuery(properties, columns);
  const levels = useGroupLevels(query, open.state.expanded, open.prune);

  return useLayoutDatabaseTable(properties, { columns, levels, open });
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
  properties: Partial<LayoutDatabaseTableProperties> = {},
): ReturnType<
  typeof renderHook<ReturnType<typeof useLayoutDatabaseTable>, unknown>
> {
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
    const { result } = renderHook(() =>
      useLayoutDatabaseTable(
        {
          anchor: new Date("2026-03-01T12:00:00.000Z"),
          events: EVENTS,
          facets: FACETS,
          grouping: [],
          onNavigationChange: () => {},
          timeZone: "UTC",
        },
        {
          columns: [],
          levels: LEVELS,
          open: { dispatch: () => {}, state: INITIAL_LAYOUT_GROUPS },
        },
      ),
    );

    expect(result.current).toStrictEqual({
      bodyReference: { current: null },
      columns: expect.any(Array),
      headReference: { current: null },
      levelIcons: expect.any(Array),
      more: expect.any(Function),
      nodeColors: undefined,
      rows: expect.any(Array),
      syncScroll: expect.any(Function),
      tableStyle: { width: expect.any(String) },
      toggle: expect.any(Function),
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
