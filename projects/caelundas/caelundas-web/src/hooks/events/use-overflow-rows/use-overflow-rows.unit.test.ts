import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOverflowRows } from "./use-overflow-rows";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { OverflowRow } from "./use-overflow-rows.types";

function event(
  id: string,
  name: string,
  start: string,
  end = start,
): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: 0,
    end: new Date(end),
    groups: [],
    id,
    name,
    note: "",
    start: new Date(start),
    tags: [],
    timezone: "UTC",
  };
}

function listDayEvents(
  events: readonly CalendarEventRecord[],
  day: string,
  timeZone: string,
): OverflowRow[] {
  return renderHook(() => useOverflowRows()).result.current.listDayEvents(
    events,
    day,
    timeZone,
  );
}

describe(useOverflowRows, () => {
  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useOverflowRows());
    const first = result.current;

    rerender();

    expect(result.current.getDayRange).toBe(first.getDayRange);
    expect(result.current.listDayEvents).toBe(first.listDayEvents);
    expect(result.current.getRowHeight).toBe(first.getRowHeight);
    expect(result.current.getRowKey).toBe(first.getRowKey);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useOverflowRows());

    expect(result.current).toStrictEqual({
      getDayRange: expect.any(Function),
      getRowHeight: expect.any(Function),
      getRowKey: expect.any(Function),
      listDayEvents: expect.any(Function),
    });
  });

  it("keeps the order the events arrive in, the Sort strip's, not its own", () => {
    const rows = listDayEvents(
      [
        event("b", "Venus", "2026-03-04T10:00:00.000Z"),
        event("c", "Earth", "2026-03-04T09:00:00.000Z"),
        event("a", "Mars", "2026-03-04T10:00:00.000Z"),
      ],
      "2026-03-04",
      "UTC",
    );

    expect(rows.map(({ record }) => record.id)).toStrictEqual(["b", "c", "a"]);
  });

  it("lists an event under way when the day began as ongoing, and leaves out another day's", () => {
    const rows = listDayEvents(
      [
        event(
          "long",
          "Long",
          "2026-03-01T10:00:00.000Z",
          "2026-03-20T10:00:00.000Z",
        ),
        event("other", "Other", "2026-03-09T10:00:00.000Z"),
      ],
      "2026-03-04",
      "UTC",
    );

    expect(rows).toMatchObject([{ ongoing: true, record: { id: "long" } }]);
  });

  it("ranges one day when no last day is given", () => {
    const { result } = renderHook(() => useOverflowRows());

    expect(result.current.getDayRange("2026-03-01", "UTC")).toStrictEqual({
      from: "2026-03-01",
      through: "2026-03-02",
      timeZone: "UTC",
    });
  });

  it("ranges through the day after a last day", () => {
    const { result } = renderHook(() => useOverflowRows());

    expect(
      result.current.getDayRange("2026-02-27", "UTC", "2026-02-28"),
    ).toStrictEqual({
      from: "2026-02-27",
      through: "2026-03-01",
      timeZone: "UTC",
    });
  });
});
