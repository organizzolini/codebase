import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableCells } from "./use-table-cells";

import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

const {
  formatCellTime,
  getTagCellEntries,
  getTagCellText,
  isPositionColumn,
  isTimeColumn,
} = renderHook(() => useTableCells()).result.current;
const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id: "a",
  name: "Event a",
  note: "",
  start: AT,
  tags: [
    { depth: 0, id: "aspect", name: "Aspect", path: "Aspect" },
    { depth: 1, id: "simple", name: "Simple", path: "Aspect / Simple" },
    {
      depth: 2,
      id: "major",
      name: "Major",
      path: "Aspect / Simple / Major",
    },
  ],
  timezone: "UTC",
};

function column(kind: TableColumn["kind"]): TableColumn {
  return { id: kind, kind, label: kind };
}

describe(useTableCells, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableCells());

    expect(result.current).toStrictEqual({
      formatCellTime: expect.any(Function),
      getTagCellEntries: expect.any(Function),
      getTagCellText: expect.any(Function),
      isPositionColumn: expect.any(Function),
      isTimeColumn: expect.any(Function),
    });
  });

  describe(getTagCellEntries, () => {
    it("lists the tags beneath a path, not the tag at it", () => {
      expect(getTagCellEntries(EVENT, "Aspect / Simple")).toStrictEqual([
        { id: "major", label: "Major" },
      ]);
    });

    it("is empty when no tag lies beneath the path", () => {
      expect(getTagCellEntries(EVENT, "Body")).toStrictEqual([]);
    });
  });

  describe(getTagCellText, () => {
    it("names the tags beneath a path by their path past it", () => {
      expect(getTagCellText(EVENT, "Aspect")).toBe("Simple, Simple / Major");
    });
  });

  describe(formatCellTime, () => {
    it("writes a time in the zone it is given", () => {
      expect(formatCellTime(AT, "UTC")).toBe("Mar 4, 2026, 10:00 AM");
      expect(formatCellTime(AT, "America/New_York")).toBe(
        "Mar 4, 2026, 5:00 AM",
      );
    });
  });

  describe(isPositionColumn, () => {
    it("is true for the group and number columns only", () => {
      expect(isPositionColumn(column("group"))).toBe(true);
      expect(isPositionColumn(column("number"))).toBe(true);
      expect(isPositionColumn(column("name"))).toBe(false);
    });
  });

  describe(isTimeColumn, () => {
    it("is true for the start, end and duration columns only", () => {
      expect(isTimeColumn(column("start"))).toBe(true);
      expect(isTimeColumn(column("end"))).toBe(true);
      expect(isTimeColumn(column("duration"))).toBe(true);
      expect(isTimeColumn(column("tag"))).toBe(false);
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableCells());
    const first = result.current;

    rerender();

    expect(result.current.formatCellTime).toBe(first.formatCellTime);
    expect(result.current.getTagCellText).toBe(first.getTagCellText);
    expect(result.current.isPositionColumn).toBe(first.isPositionColumn);
  });
});
