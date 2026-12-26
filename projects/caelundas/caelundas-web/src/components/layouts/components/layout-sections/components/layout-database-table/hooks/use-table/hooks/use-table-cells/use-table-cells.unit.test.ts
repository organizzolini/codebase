import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OPEN_START } from "../../../../../../../../../calendar-frame/events-api.constants";

import { useTableCells } from "./use-table-cells";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../../../layout-database-table.types";

const {
  formatCellTime,
  getAttributeCellEntries,
  getAttributeCellText,
  isPositionColumn,
  isTimeColumn,
} = renderHook(() => useTableCells()).result.current;
const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENT: CalendarEventRecord = {
  attributes: [
    {
      depth: 1,
      id: "body-mars",
      name: "Mars",
      names: ["Body", "Mars"],
      path: "body_mars",
    },
    {
      depth: 1,
      id: "body-venus",
      name: "Venus",
      names: ["Body", "Venus"],
      path: "body_venus",
    },
    {
      depth: 1,
      id: "sign-aries",
      name: "Aries",
      names: ["Sign", "Aries"],
      path: "sign_aries",
    },
  ],
  color: null,
  durationMinutes: 0,
  end: AT,
  id: "a",
  name: "Event a",
  note: "",
  start: AT,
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
      getAttributeCellEntries: expect.any(Function),
      getAttributeCellText: expect.any(Function),
      isPositionColumn: expect.any(Function),
      isTimeColumn: expect.any(Function),
    });
  });

  describe(getAttributeCellEntries, () => {
    it("lists every value the event has of a field", () => {
      expect(getAttributeCellEntries(EVENT, "body")).toStrictEqual([
        { id: "body-mars", label: "Mars" },
        { id: "body-venus", label: "Venus" },
      ]);
    });

    it("is empty when the event has no value of the field", () => {
      expect(getAttributeCellEntries(EVENT, "element")).toStrictEqual([]);
    });
  });

  describe(getAttributeCellText, () => {
    it("names every value the event has of a field", () => {
      expect(getAttributeCellText(EVENT, "body")).toBe("Mars, Venus");
    });
  });

  describe(formatCellTime, () => {
    it("writes a time in the zone it is given", () => {
      expect(formatCellTime(AT, "UTC")).toBe("Mar 4, 2026, 10:00 AM");
      expect(formatCellTime(AT, "America/New_York")).toBe(
        "Mar 4, 2026, 5:00 AM",
      );
    });

    it("writes an open edge as endless", () => {
      expect(formatCellTime(OPEN_START, "UTC")).toBe("∞");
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
      expect(isTimeColumn(column("attribute"))).toBe(false);
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableCells());
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual(first);
  });
});
