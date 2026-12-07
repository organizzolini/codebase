import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_ROW_MINIMUM_HEIGHT } from "../../../components/events/calendar-event-row/calendar-event-row.constants";

import { useClusterRows } from "./use-cluster-rows";

import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";

const RECORD: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-04T10:00:00.000Z"),
  groups: [],
  id: "a",
  name: "Venus",
  note: "",
  start: new Date("2026-03-04T10:00:00.000Z"),
  tags: [],
  timezone: "UTC",
};

describe(useClusterRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterRows());

    expect(result.current).toStrictEqual({
      getRowHeight: expect.any(Function),
      getRowKey: expect.any(Function),
    });
  });

  it("names a row by its event and sizes it by its tags", () => {
    const { result } = renderHook(() => useClusterRows());

    expect(result.current.getRowKey(RECORD)).toBe("a");
    expect(result.current.getRowHeight(RECORD, 800)).toBe(
      EVENT_ROW_MINIMUM_HEIGHT,
    );
  });
});
