import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useLayoutTimelineWindow } from "./use-layout-timeline-window";

import type { TimelineLayout } from "../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

const ROWS = 40;
const ROW_HEIGHT = 100;
const START = new Date("2026-03-04T00:00:00.000Z");

/**
 * A timeline body whose rows are laid out one under another.
 */
function createBody(): HTMLDivElement {
  const container = document.createElement("div");

  container.innerHTML = `<div data-slot="gantt-timeline-pane"><div data-slot="scroll-area-viewport"><div>${Array.from(
    { length: ROWS },
    (_, index) =>
      `<div data-gantt-row data-gantt-row-id="row-${String(index)}"></div>`,
  ).join("")}</div></div></div>`;
  Object.defineProperty(
    container.querySelector('[data-slot="scroll-area-viewport"]'),
    "clientHeight",
    { value: 2 * ROW_HEIGHT },
  );

  return container;
}

/**
 * A layout of many rows, each holding one bar.
 */
function createLayout(): TimelineLayout {
  const ids = Array.from(
    { length: ROWS },
    (_, index) => `row-${String(index)}`,
  );

  return {
    bars: ids.map((id): GanttEvent<TimelineBar> => ({
      data: { names: [id], records: [] },
      end: START,
      id,
      resourceId: id,
      start: START,
      title: id,
    })),
    resources: ids.map((id) => ({ id, title: id })),
  };
}

describe(useLayoutTimelineWindow, () => {
  beforeEach(() => {
    vi.stubGlobal(
      "requestAnimationFrame",
      (callback: FrameRequestCallback): number => {
        callback(0);

        return 1;
      },
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal(
      "ResizeObserver",
      class {
        public disconnect = vi.fn();
        public observe = vi.fn();
      },
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      height: ROW_HEIGHT,
    } as DOMRect);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("hands every bar until the rows are measured", () => {
    const layout = createLayout();
    const { result } = renderHook(() => useLayoutTimelineWindow(layout));

    expect(result.current.shownBars).toHaveLength(ROWS);
  });

  it("keeps only the bars of the rows in view once measured", async () => {
    const layout = createLayout();
    const { result } = renderHook(() => useLayoutTimelineWindow(layout));

    act(() => {
      result.current.setContainer(createBody());
    });

    await vi.waitFor(() => {
      expect(result.current.shownBars.length).toBeLessThan(ROWS);
    });

    expect(result.current.shownBars.length).toBeGreaterThan(0);
  });

  it("hands every bar again for a new layout until it is measured", async () => {
    let layout = createLayout();
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineWindow(layout),
    );

    act(() => {
      result.current.setContainer(createBody());
    });
    await vi.waitFor(() => {
      expect(result.current.shownBars.length).toBeLessThan(ROWS);
    });

    layout = createLayout();
    rerender();

    await vi.waitFor(() => {
      expect(result.current.shownBars.length).toBeLessThan(ROWS);
    });
  });

  it("returns its result", () => {
    const layout = createLayout();
    const { result } = renderHook(() => useLayoutTimelineWindow(layout));

    expect(result.current).toStrictEqual({
      setContainer: expect.any(Function),
      shownBars: expect.any(Array),
    });
  });
});
