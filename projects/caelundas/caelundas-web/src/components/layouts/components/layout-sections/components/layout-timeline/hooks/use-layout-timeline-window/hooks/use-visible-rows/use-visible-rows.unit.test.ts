import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useViewportReaders } from "../use-viewport-readers/use-viewport-readers";
import { useWindowRows } from "../use-window-rows/use-window-rows";

import { useVisibleRows } from "./use-visible-rows";

const { getVisibleTimelineRows } = renderHook(() => useWindowRows()).result
  .current;
const READERS = renderHook(() => useViewportReaders()).result.current;

const VIEWPORT_HTML =
  '<div data-slot="gantt-timeline-pane"><div data-slot="scroll-area-viewport"><div>' +
  '<div data-gantt-row data-gantt-row-id="a"></div>' +
  '<div data-gantt-row data-gantt-row-id="b"></div>' +
  "</div></div></div>";

/**
 * Lets the observers a change woke run.
 */
async function flush(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

describe(useVisibleRows, () => {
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useVisibleRows(getVisibleTimelineRows, READERS),
    );

    expect(result.current).toStrictEqual({
      watchVisibleRows: expect.any(Function),
    });
  });

  it("reports nothing while the container holds no timeline body", () => {
    const { result } = renderHook(() =>
      useVisibleRows(getVisibleTimelineRows, READERS),
    );
    const onChange = vi.fn();
    const container = document.createElement("div");
    const stop = result.current.watchVisibleRows(container, onChange);

    expect(onChange).not.toHaveBeenCalled();

    stop();
  });

  it("reports null while the body is not laid out", () => {
    const { result } = renderHook(() =>
      useVisibleRows(getVisibleTimelineRows, READERS),
    );
    const onChange = vi.fn();
    const container = document.createElement("div");

    container.innerHTML = VIEWPORT_HTML;
    document.body.append(container);

    const stop = result.current.watchVisibleRows(container, onChange);

    expect(onChange).toHaveBeenCalledWith(null);

    stop();
    container.remove();
  });

  it("finds a body added later, and measures nothing again for bars redrawn in it", async () => {
    const { result } = renderHook(() =>
      useVisibleRows(getVisibleTimelineRows, READERS),
    );
    const onChange = vi.fn();
    const container = document.createElement("div");

    document.body.append(container);

    const stop = result.current.watchVisibleRows(container, onChange);

    container.innerHTML = VIEWPORT_HTML;
    Object.defineProperty(
      container.querySelector('[data-slot="scroll-area-viewport"]'),
      "clientHeight",
      { value: 500 },
    );
    await flush();

    expect(onChange).toHaveBeenCalledWith(new Set(["a", "b"]));

    // Redrawn bars in a body already found measure nothing again.
    const calls = onChange.mock.calls.length;

    container.firstElementChild?.append(document.createElement("span"));
    await flush();

    expect(onChange).toHaveBeenCalledTimes(calls);

    stop();
    container.remove();
  });

  it("measures again as the page scrolls or resizes, until stopped", () => {
    // Frames wait to be run, as a browser's do.
    const frames: FrameRequestCallback[] = [];
    const runFrames = (): void => {
      for (const frame of frames.splice(0)) {
        frame(0);
      }
    };

    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
      frames.push(frame),
    );

    const readViewport = vi.fn<typeof READERS.readViewport>(
      READERS.readViewport,
    );
    const { result } = renderHook(() =>
      useVisibleRows(getVisibleTimelineRows, { ...READERS, readViewport }),
    );
    const container = document.createElement("div");

    container.innerHTML = VIEWPORT_HTML;

    const stop = result.current.watchVisibleRows(container, vi.fn());

    runFrames();

    expect(readViewport).toHaveBeenCalledTimes(1);

    globalThis.dispatchEvent(new Event("scroll"));
    runFrames();

    expect(readViewport).toHaveBeenCalledTimes(2);

    globalThis.dispatchEvent(new Event("resize"));
    runFrames();

    expect(readViewport).toHaveBeenCalledTimes(3);

    stop();
    globalThis.dispatchEvent(new Event("scroll"));
    runFrames();

    expect(readViewport).toHaveBeenCalledTimes(3);
  });

  it("returns the same function across a rerender with the same inputs", () => {
    expect(
      readChangedMembers(() => useVisibleRows(getVisibleTimelineRows, READERS)),
    ).toStrictEqual([]);
  });
});
