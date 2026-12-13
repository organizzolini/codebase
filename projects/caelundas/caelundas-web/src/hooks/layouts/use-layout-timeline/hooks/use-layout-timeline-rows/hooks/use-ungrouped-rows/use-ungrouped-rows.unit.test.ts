import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useUngroupedRows } from "./use-ungrouped-rows";

import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";

const replaced = vi.hoisted(() => ({
  getEventLabel: undefined as
    | ((event: CalendarEventRecord) => EventLabel)
    | undefined,
}));

vi.mock(
  import("../../../../../../events/use-event-label/use-event-label"),
  async (importOriginal) => {
    const original = await importOriginal();

    return {
      ...original,
      useEventLabel: () => {
        const real = original.useEventLabel();

        return {
          ...real,
          getEventLabel: replaced.getEventLabel ?? real.getEventLabel,
        };
      },
    };
  },
);

/**
 * An event at the start of an hour.
 */
function record(): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, 4, 0, 0));

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    groups: [],
    id: "event-0",
    name: "Event 0",
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(useUngroupedRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useUngroupedRows());

    expect(result.current).toStrictEqual({
      toUngroupedRows: expect.any(Function),
    });
  });

  it("keeps its function across a rerender of the same inputs", () => {
    const { rerender, result } = renderHook(() => useUngroupedRows());
    const first = result.current.toUngroupedRows;

    rerender();

    expect(result.current.toUngroupedRows).toBe(first);
  });

  it("puts every event on the one row, titled by a changed getEventLabel after a rerender", () => {
    const { rerender, result } = renderHook(() => useUngroupedRows());
    const first = result.current.toUngroupedRows;
    const rows = first([record()]);

    expect(rows.counts.get(rows.resources[0]?.id ?? "")).toBe(1);
    expect(rows.events[0]?.title).toBe("Event 0");

    replaced.getEventLabel = () => ({
      details: undefined,
      glyphs: "glyphs",
      name: "name",
    });
    rerender();

    expect(result.current.toUngroupedRows).not.toBe(first);
    expect(result.current.toUngroupedRows([record()]).events[0]?.title).toBe(
      "glyphs",
    );

    replaced.getEventLabel = undefined;
  });
});
