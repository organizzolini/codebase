import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSkyfieldPlayback } from "../use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import { useSkyfieldRangePlayback } from "./use-skyfield-range-playback";

const {
  clearSkyfieldPlaybackKeyframes,
  getSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  toggleSkyfieldPlayback,
} = renderHook(() => useSkyfieldPlayback()).result.current;

describe(useSkyfieldRangePlayback, () => {
  // The playback store is module-level, so it would reach later test files.
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    clearSkyfieldPlaybackKeyframes();
  });

  it("returns its result", () => {
    const frames: FrameRequestCallback[] = [];
    const request = vi
      .spyOn(globalThis, "requestAnimationFrame")
      .mockImplementation((callback) => frames.push(callback));
    const cancel = vi.spyOn(globalThis, "cancelAnimationFrame");
    const clock = vi.spyOn(performance, "now").mockReturnValue(0);
    // The state follows the clock ten times a second.
    const wall = vi.spyOn(Date, "now").mockReturnValue(1000);
    const start = Date.parse("2026-01-01T00:00:00.000Z");
    const { rerender, result, unmount } = renderHook(
      (playing) =>
        useSkyfieldRangePlayback({
          first: "2026-01-01",
          last: "2026-01-02",
          playing,
        }),
      { initialProps: false },
    );

    expect(result.current).toStrictEqual({});
    expect(getSkyfieldPlayback()).toMatchObject({
      currentTimeMs: start,
      rangeEndMs: Date.parse("2026-01-02T23:59:59.000Z"),
      rangeStartMs: start,
    });
    expect(request).not.toHaveBeenCalled();

    act(() => {
      toggleSkyfieldPlayback();
    });
    rerender(true);
    wall.mockReturnValue(2000);
    act(() => {
      frames.at(-1)?.(100);
    });

    expect(getSkyfieldPlayback().currentTimeMs).toBeGreaterThan(start);
    expect(frames).toHaveLength(2);

    unmount();

    expect(cancel).toHaveBeenLastCalledWith(2);

    for (const spy of [request, cancel, clock, wall]) {
      spy.mockRestore();
    }
  });
});
