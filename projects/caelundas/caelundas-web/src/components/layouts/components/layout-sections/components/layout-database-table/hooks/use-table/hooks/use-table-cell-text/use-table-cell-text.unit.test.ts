import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createEventRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useTableCellText } from "./use-table-cell-text";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../../../layout-database-table.types";

const EVENT: CalendarEventRecord = createEventRecord({
  end: new Date("2026-03-01T01:00:00Z"),
  id: "a",
  name: "Event a",
  start: new Date("2026-03-01T00:00:00Z"),
});
const START: TableColumn = { id: "start", kind: "start", label: "Start" };
const ATTRIBUTE: TableColumn = {
  id: "venus",
  kind: "attribute",
  label: "Venus",
  prefix: "venus",
};

const formatDurationSpan = vi.fn(() => "");

describe(useTableCellText, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTableCellText({
        formatCellTime: vi.fn(),
        formatDurationSpan: vi.fn(),
        getAttributeCellText: vi.fn(),
      }),
    );

    expect(result.current).toStrictEqual({
      formatEventDuration: expect.any(Function),
      getCellText: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender, and writes anew for a new formatCellTime", () => {
    const getAttributeCellText = vi.fn(() => "");
    const one = vi.fn(() => "one");
    const two = vi.fn(() => "two");
    const { rerender, result } = renderHook(
      ({ formatCellTime }) =>
        useTableCellText({
          formatCellTime,
          formatDurationSpan,
          getAttributeCellText,
        }),
      { initialProps: { formatCellTime: one } },
    );
    const first = result.current;

    rerender({ formatCellTime: one });

    expect(result.current.getCellText).toBe(first.getCellText);
    expect(result.current.formatEventDuration).toBe(first.formatEventDuration);

    rerender({ formatCellTime: two });

    expect(result.current.getCellText).not.toBe(first.getCellText);
    expect(result.current.getCellText(EVENT, START, "UTC")).toBe("two");
  });

  it("writes an instant, and a time by the function it is given", () => {
    const { result } = renderHook(() =>
      useTableCellText({
        formatCellTime: () => "a time",
        formatDurationSpan,
        getAttributeCellText: () => "an attribute",
      }),
    );

    expect(result.current.formatEventDuration(EVENT)).toBe("Instant");
    expect(result.current.getCellText(EVENT, START, "UTC")).toBe("a time");
    expect(result.current.getCellText(EVENT, ATTRIBUTE, "UTC")).toBe(
      "an attribute",
    );
  });

  it("writes the length of an event with an open edge as endless", () => {
    const { result } = renderHook(() =>
      useTableCellText({
        formatCellTime: vi.fn<() => string>(),
        formatDurationSpan,
        getAttributeCellText: vi.fn<() => string>(),
      }),
    );

    expect(
      result.current.formatEventDuration({
        ...EVENT,
        durationMinutes: Infinity,
      }),
    ).toBe("∞");
  });
});
