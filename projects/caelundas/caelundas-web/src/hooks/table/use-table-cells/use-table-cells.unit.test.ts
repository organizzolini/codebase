import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableCells } from "./use-table-cells";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

const { getCellText, getTagCellEntries } = renderHook(() => useTableCells())
  .result.current;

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
}

const TAG_COLUMN: TableColumn = {
  id: "tag:aspect",
  kind: "tag",
  label: "Aspect",
  prefix: "Aspect",
};

describe(useTableCells, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableCells());

    expect(result.current).toStrictEqual({
      formatCellTime: expect.any(Function) as unknown,
      formatEventDuration: expect.any(Function) as unknown,
      getCellText: expect.any(Function) as unknown,
      getTagCellEntries: expect.any(Function) as unknown,
    });
  });

  describe(getCellText, () => {
    const event = record("a", "2026-03-04T10:00:00.000Z");

    it("shows an event's name", () => {
      expect(
        getCellText(event, { id: "name", kind: "name", label: "Name" }, "UTC"),
      ).toBe("Event a");
    });

    it("writes the duration in its largest units, or Instant when it lasts no time", () => {
      const duration = {
        id: "duration",
        kind: "duration",
        label: "Duration",
      } as const;

      expect(
        getCellText({ ...event, durationMinutes: 60 }, duration, "UTC"),
      ).toBe("1 h");
      expect(
        getCellText({ ...event, durationMinutes: 200 }, duration, "UTC"),
      ).toBe("3 h 20 min");
      expect(
        getCellText({ ...event, durationMinutes: 0 }, duration, "UTC"),
      ).toBe("Instant");
    });

    it("writes the start and end in the data's zone", () => {
      const start = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "UTC",
      );
      const end = getCellText(
        event,
        { id: "end", kind: "end", label: "End" },
        "UTC",
      );
      const eastern = getCellText(
        event,
        { id: "start", kind: "start", label: "Start" },
        "America/New_York",
      );

      expect(start).toBe("Mar 4, 2026, 10:00 AM");
      expect(end).toBe("Mar 4, 2026, 11:00 AM");
      expect(eastern).toBe("Mar 4, 2026, 5:00 AM");
    });

    it("names the tags beneath a tag column's path, by their path past it", () => {
      expect(getCellText(event, TAG_COLUMN, "UTC")).toBe(
        "Simple, Simple / Major",
      );
      expect(
        getCellText(event, { ...TAG_COLUMN, prefix: "Aspect / Simple" }, "UTC"),
      ).toBe("Major");
    });

    it("shows nothing when the event has no tag there", () => {
      expect(getCellText(event, { ...TAG_COLUMN, prefix: "Body" }, "UTC")).toBe(
        "",
      );
    });
  });

  describe(getTagCellEntries, () => {
    const event = record("a", "2026-03-04T10:00:00.000Z");

    it("lists the tags beneath a path, not the tag at it", () => {
      expect(getTagCellEntries(event, "Aspect / Simple")).toStrictEqual([
        { id: "major", label: "Major" },
      ]);
    });

    it("is empty when no tag lies beneath the path", () => {
      expect(getTagCellEntries(event, "Body")).toStrictEqual([]);
    });
  });
});
