import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { createEventRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { useGanttEvents } from "../use-gantt-events/use-gantt-events";

import { useUngroupedRows } from "./use-ungrouped-rows";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventLabel } from "../../../use-event-label/use-event-label.types";

vi.hoisted(() => {
  vi.resetModules();
});

const replaced = vi.hoisted(() => ({
  getEventLabel: undefined as
    | ((event: CalendarEventRecord) => EventLabel)
    | undefined,
}));

vi.mock(
  import("../../../use-event-label/use-event-label"),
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

const { toGanttEvent } = renderHook(() => useGanttEvents()).result.current;

/**
 * An event at the start of an hour.
 */
function record(): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, 4, 0, 0));

  return createEventRecord({ id: "event-0", name: "Event 0", start: at });
}

describe(useUngroupedRows, () => {
  afterEach(() => {
    replaced.getEventLabel = undefined;
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useUngroupedRows({ toGanttEvent }));

    expect(result.current).toStrictEqual({
      toUngroupedRows: expect.any(Function),
    });
  });

  it("keeps its function across a rerender of the same inputs", () => {
    expect(
      readChangedMembers(() => useUngroupedRows({ toGanttEvent })),
    ).toStrictEqual([]);
  });

  it("puts every event on the one row, titled by a changed getEventLabel after a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useUngroupedRows({ toGanttEvent }),
    );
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
  });
});
