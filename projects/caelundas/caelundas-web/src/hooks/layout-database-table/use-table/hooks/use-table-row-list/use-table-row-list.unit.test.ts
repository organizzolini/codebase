import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableRowList } from "./use-table-row-list";

import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

function compareByStart(
  left: CalendarEventRecord,
  right: CalendarEventRecord,
): number {
  return left.start.getTime() - right.start.getTime();
}

function record(id: string, start: string): CalendarEventRecord {
  const at = new Date(start);

  return {
    color: null,
    durationMinutes: 0,
    end: new Date(at.getTime() + 3_600_000),
    groups: [],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

const EVENTS = [
  record("b", "2026-03-02T00:00:00Z"),
  record("a", "2026-03-01T00:00:00Z"),
];
const VIEW = { expanded: new Set<string>() } as const;

describe(useTableRowList, () => {
  it("returns its result", () => {
    const getListLimit = vi.fn(() => 10);
    const { result } = renderHook(() =>
      useTableRowList({ compareByStart, getListLimit }),
    );

    expect(result.current).toStrictEqual({
      appendEvents: expect.any(Function),
      appendGroups: expect.any(Function),
      toTableRows: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender, and lists anew for a new getListLimit", () => {
    const all = vi.fn((_id: string, count: number) => count);
    const one = vi.fn(() => 1);
    const { rerender, result } = renderHook(
      ({ getListLimit }) => useTableRowList({ compareByStart, getListLimit }),
      { initialProps: { getListLimit: all } },
    );
    const first = result.current;

    rerender({ getListLimit: all });

    expect(result.current.toTableRows).toBe(first.toTableRows);
    expect(
      first.toTableRows([], EVENTS, VIEW).map((row) => row.id),
    ).toStrictEqual(["a", "b"]);

    rerender({ getListLimit: one });

    expect(result.current.toTableRows).not.toBe(first.toTableRows);
    expect(
      result.current.toTableRows([], EVENTS, VIEW).map((row) => row.kind),
    ).toStrictEqual(["event", "more"]);
  });

  it("orders the events by the comparison it is given", () => {
    const getListLimit = vi.fn((_id: string, count: number) => count);
    const { result } = renderHook(() =>
      useTableRowList({
        compareByStart: (left, right) => compareByStart(right, left),
        getListLimit,
      }),
    );

    expect(
      result.current.toTableRows([], EVENTS, VIEW).map((row) => row.id),
    ).toStrictEqual(["b", "a"]);
  });
});
