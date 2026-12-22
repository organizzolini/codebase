import { renderHook } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { useGanttEvents } from "../use-gantt-events/use-gantt-events";

import { useUngroupedRows } from "./use-ungrouped-rows";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventLabel } from "../../../use-event-label/use-event-label.types";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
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

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    id: "event-0",
    name: "Event 0",
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(useUngroupedRows, () => {
  afterEach(() => {
    replaced.getEventLabel = undefined;
  });

  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useUngroupedRows({ toGanttEvent }));

    expect(result.current).toStrictEqual({
      toUngroupedRows: expect.any(Function),
    });
  });

  it("keeps its function across a rerender of the same inputs", () => {
    const { rerender, result } = renderHook(() =>
      useUngroupedRows({ toGanttEvent }),
    );
    const first = result.current.toUngroupedRows;

    rerender();

    expect(result.current.toUngroupedRows).toBe(first);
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
