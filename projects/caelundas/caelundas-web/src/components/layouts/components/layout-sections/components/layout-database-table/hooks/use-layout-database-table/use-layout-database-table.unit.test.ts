import { renderHook } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { useGroupLevels } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useTableColumns } from "../use-table-columns/use-table-columns";
import { useTableRows } from "../use-table-rows/use-table-rows";

import { useLayoutDatabaseTable } from "./use-layout-database-table";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { TableLayoutProperties } from "../../layout-database-table.types";
import type {
  UseLayoutDatabaseTableData,
  UseLayoutDatabaseTableOptions,
} from "./use-layout-database-table.types";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

const { LEVELS } = vi.hoisted(() => ({
  LEVELS: {
    error: null,
    expandAll: vi.fn(),
    groups: [],
    loadMore: vi.fn(),
    loadMoreEvents: vi.fn(),
    pages: new Map(),
    retry: vi.fn(),
  },
}));

vi.mock(
  import("../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels"),
  () => ({
    useGroupLevels: vi.fn(() => LEVELS),
  }),
);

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
  const { columns } = useTableColumns(properties);
  const open = useLayoutOpen();
  const levels = useGroupLevels(properties.tree, open.read, open.prune);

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
      tree: null,
      ...properties,
    }),
  );
}

describe(useLayoutDatabaseTable, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const options = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [],
      onNavigationChange: () => {},
      timeZone: "UTC",
      tree: null,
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
        tree: null,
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

  it("titles the days it lists to the toolbar", () => {
    const onNavigationChange = vi.fn();

    renderTable({ onNavigationChange });

    expect(onNavigationChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
