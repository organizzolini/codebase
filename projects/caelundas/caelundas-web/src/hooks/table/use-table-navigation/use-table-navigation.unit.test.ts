import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableNavigation } from "./use-table-navigation";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

const { createTableNavigation, listTableEvents, toggleExpanded } = renderHook(
  () => useTableNavigation(),
).result.current;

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

describe(useTableNavigation, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableNavigation());

    expect(result.current).toStrictEqual({
      createTableNavigation: expect.any(Function) as unknown,
      listTableEvents: expect.any(Function) as unknown,
      toggleExpanded: expect.any(Function) as unknown,
    });
  });

  describe(createTableNavigation, () => {
    const navigation = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      dayCount: 30,
      timeZone: "UTC",
    };

    it("titles the days listed, the last one included", () => {
      expect(
        createTableNavigation({ ...navigation, onDateChange: () => {} }).title,
      ).toBe("2026-03-01 – 2026-03-30");
    });

    it("steps a period forward and back from the first day", () => {
      const onDateChange = vi.fn<(date: Date) => void>();
      const stepped = createTableNavigation({ ...navigation, onDateChange });

      stepped.next();
      stepped.prev();

      expect(
        onDateChange.mock.calls.map(([date]) => date.toISOString()),
      ).toStrictEqual(["2026-03-31T12:00:00.000Z", "2026-01-30T12:00:00.000Z"]);
    });

    it("goes to today", () => {
      const onDateChange = vi.fn<(date: Date) => void>();

      createTableNavigation({ ...navigation, onDateChange }).today();

      expect(onDateChange).toHaveBeenCalledTimes(1);
    });
  });

  describe(toggleExpanded, () => {
    it("opens a closed group and closes an open one, leaving the input as it was", () => {
      const none = new Set<string>();
      const open = toggleExpanded(none, "a");

      expect([...open]).toStrictEqual(["a"]);
      expect([...toggleExpanded(open, "a")]).toStrictEqual([]);
      expect(none.size).toBe(0);
    });
  });

  describe(listTableEvents, () => {
    it("keeps only the events in the range, in the order given", () => {
      const listed = listTableEvents({
        anchor: new Date("2026-03-01T12:00:00.000Z"),
        dayCount: 30,
        events: [
          record("late", "2026-03-09T10:00:00.000Z"),
          record("early", "2026-03-01T10:00:00.000Z"),
          record("outside", "2027-01-01T10:00:00.000Z"),
        ],
        timeZone: "UTC",
      });

      expect(listed.map((event) => event.id)).toStrictEqual(["late", "early"]);
    });
  });
});
