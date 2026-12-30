import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAxisDay } from "./use-axis-day";

import type { PointerEvent } from "react";

const DAY = 86_400_000;
const START = Date.parse("2026-06-01T04:00:00.000Z");

/** The Gantt's two rows of dates, 100 pixels a day from 50 pixels in, and a row beneath them. */
function createTimeline(): {
  axis: HTMLElement;
  month: Element;
  row: Element;
} {
  const header = document.createElement("div");
  const axis = document.createElement("div");
  const month = document.createElement("div");

  header.dataset["slot"] = "gantt-timeline-header";
  axis.dataset["ganttAxis"] = "";
  axis.dataset["ganttRangeEnd"] = String(START + 30 * DAY);
  axis.dataset["ganttRangeStart"] = String(START);
  axis.getBoundingClientRect = () => new DOMRect(50, 0, 3000, 32);
  header.append(month, axis);

  return { axis, month, row: document.createElement("p") };
}

/** The day the hook gives after a press. */
function press(
  target: Element,
  clientX: number,
): Pick<ReturnType<typeof useAxisDay>, "day" | "label"> {
  const { result } = renderHook(() => useAxisDay("America/New_York"));

  act(() => {
    result.current.handlePointerDown({
      clientX,
      target,
    } as unknown as PointerEvent<HTMLElement>);
  });

  return { day: result.current.day, label: result.current.label };
}

describe(useAxisDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAxisDay("America/New_York"));

    expect(result.current).toStrictEqual({
      day: undefined,
      handlePointerDown: expect.any(Function),
      label: undefined,
    });
  });

  it("reads the day under a press on either row of dates, in the timeline's zone", () => {
    const { axis, month } = createTimeline();
    const day = { day: "2026-06-21", label: "Sun 21, June 2026" };

    expect(press(axis, 2051)).toStrictEqual(day);
    expect(press(month, 2149)).toStrictEqual(day);
  });

  it("stays within the days shown at the last pixel", () => {
    expect(press(createTimeline().axis, 3050).day).toBe("2026-06-30");
  });

  it("reads the right day where the clocks change, its day drawn as wide as it is long", () => {
    const { axis } = createTimeline();
    const start = Date.parse("2026-11-01T04:00:00.000Z");

    // New York's first day of November has 25 hours, so its column ends at 154 and not 150 pixels.
    axis.dataset["ganttRangeStart"] = String(start);
    axis.dataset["ganttRangeEnd"] = String(start + 30 * DAY + DAY / 24);

    expect(press(axis, 153).day).toBe("2026-11-01");
    expect(press(axis, 155).day).toBe("2026-11-02");
  });

  it("reads no day from a press on the rows", () => {
    expect(press(createTimeline().row, 2051).day).toBeUndefined();
  });
});
