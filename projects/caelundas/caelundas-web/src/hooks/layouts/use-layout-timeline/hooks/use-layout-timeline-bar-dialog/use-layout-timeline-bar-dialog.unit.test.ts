import { act, renderHook } from "@testing-library/react";
import { isValidElement } from "react";
import { describe, expect, it } from "vitest";

import { useLayoutTimelineBarDialog } from "./use-layout-timeline-bar-dialog";

import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GanttOccurrence } from "@codebase/presentation";

const RECORD: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: new Date(Date.UTC(2026, 2, 4)),
  groups: [],
  id: "a",
  name: "♂️ → ♈ Mars enters Aries",
  note: "Mars enters Aries",
  start: new Date(Date.UTC(2026, 2, 4)),
  tags: [],
  timezone: "UTC",
};

function readDialog(dialog: unknown): { members: unknown; title: unknown } {
  if (!isValidElement<{ members: unknown; title: unknown }>(dialog)) {
    throw new Error("Expected the dialog to be an element");
  }

  return dialog.props;
}

describe(useLayoutTimelineBarDialog, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutTimelineBarDialog("UTC"));

    expect(readDialog(result.current.dialog)).toStrictEqual(
      expect.objectContaining({ members: undefined, title: "" }),
    );
    expect(result.current).toStrictEqual({
      dialog: expect.anything(),
      handleEventClick: expect.any(Function),
    });
  });

  it("opens the dialog on the events of the marker clicked", () => {
    const { result } = renderHook(() => useLayoutTimelineBarDialog("UTC"));
    const occurrence = {
      event: { data: { names: ["Mars enters Aries"], records: [RECORD] } },
    } as unknown as GanttOccurrence<TimelineBar>;

    act(() => {
      result.current.handleEventClick(occurrence);
    });

    expect(readDialog(result.current.dialog)).toStrictEqual(
      expect.objectContaining({
        members: [RECORD],
        title: "Mars enters Aries",
      }),
    );
  });

  it("opens nothing for a marker without events", () => {
    const { result } = renderHook(() => useLayoutTimelineBarDialog("UTC"));
    const occurrence = {
      event: { data: { names: [], records: [] } },
    } as unknown as GanttOccurrence<TimelineBar>;

    act(() => {
      result.current.handleEventClick(occurrence);
    });

    expect(readDialog(result.current.dialog)).toStrictEqual(
      expect.objectContaining({ members: undefined, title: "" }),
    );
  });

  it("titles several events by their count", () => {
    const { result } = renderHook(() => useLayoutTimelineBarDialog("UTC"));
    const occurrence = {
      event: {
        data: { names: [], records: [RECORD, { ...RECORD, id: "b" }] },
      },
    } as unknown as GanttOccurrence<TimelineBar>;

    act(() => {
      result.current.handleEventClick(occurrence);
    });

    expect(readDialog(result.current.dialog)).toStrictEqual(
      expect.objectContaining({ title: "2 events" }),
    );
  });

  it("keeps its handler and dialog across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineBarDialog("UTC"),
    );
    const first = result.current;

    rerender();

    expect(result.current.handleEventClick).toBe(first.handleEventClick);
    expect(result.current.dialog).toBe(first.dialog);
  });
});
