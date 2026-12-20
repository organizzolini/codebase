import { afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceSkyfieldPlayback,
  clearSkyfieldPlaybackKeyframes,
  getEmptySkyfieldPlayback,
  getPlaybackKeyframeStepMs,
  getSkyfieldPlayback,
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  setSkyfieldPlaybackSpeed,
  storeSkyfieldPlaybackKeyframe,
  subscribeSkyfieldPlayback,
  subscribeSkyfieldPlaybackFrame,
  toggleSkyfieldPlayback,
  toggleSkyfieldPlaybackLoop,
} from "./skyfield-playback.utilities";

describe("skyfield-playback.utilities", () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
  });

  it("drives playback range, keyframe buffering, speed, loop, and restart", () => {
    const listener = vi.fn<() => void>();
    const frameListener = vi.fn<() => void>();
    const unsubscribe = subscribeSkyfieldPlayback(listener);
    const unsubscribeFrames = subscribeSkyfieldPlaybackFrame(frameListener);
    const start = Date.parse("2026-12-01T00:00:00.000Z");
    const end = Date.parse("2026-12-02T00:00:00.000Z");

    expect(getEmptySkyfieldPlayback().speed).toBe("1d");
    expect(getPlaybackKeyframeStepMs("1m")).toBe(60_000);
    expect(getPlaybackKeyframeStepMs("1d")).toBe(43_200_000);
    expect(getPlaybackKeyframeStepMs("7d")).toBe(86_400_000);
    expect(getSkyfieldPlaybackBracket(start)).toBeUndefined();

    setSkyfieldPlaybackRange(start, end);
    setSkyfieldPlaybackRange(start, end);
    advanceSkyfieldPlayback(1);

    expect(getSkyfieldPlaybackClockMs()).toBe(start);

    // Buffered keyframes hold at ceiling until lookahead arrives
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: start,
    });
    toggleSkyfieldPlayback();
    advanceSkyfieldPlayback(0.5);

    expect(getSkyfieldPlaybackClockMs()).toBe(start);

    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: end,
    });
    // Out-of-order insertion and duplicate replacement stay sorted
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "<g />",
      bodies: [],
      timeMs: start + 1000,
    });
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "<g />",
      bodies: [],
      timeMs: start + 1000,
    });

    expect(getSkyfieldPlaybackBracket(start + 500)?.before.timeMs).toBe(start);
    expect(getSkyfieldPlaybackBracket(start + 500)?.after.timeMs).toBe(
      start + 1000,
    );

    setSkyfieldPlaybackSpeed("1d");

    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 200);

    advanceSkyfieldPlayback(0.5);
    nowSpy.mockRestore();

    expect(getSkyfieldPlaybackClockMs()).toBe(start + 43_200_000);
    expect(getSkyfieldPlayback().currentTimeMs).toBe(start + 43_200_000);
    expect(frameListener).toHaveBeenCalledWith();

    // Caps keyframe buffer at 64 entries
    for (let index = 0; index < 66; index += 1) {
      storeSkyfieldPlaybackKeyframe({
        aspectsMarkup: "",
        bodies: [],
        timeMs: start + index * 60_000,
      });
    }

    // Reaching end pauses when loop=false, and toggling Play restarts at start
    advanceSkyfieldPlayback(1);

    expect(getSkyfieldPlayback().playing).toBe(false);
    expect(getSkyfieldPlaybackClockMs()).toBe(end);

    toggleSkyfieldPlayback();

    expect(getSkyfieldPlayback().playing).toBe(true);
    expect(getSkyfieldPlaybackClockMs()).toBe(start);

    // Loop mode wraps back to start without pausing
    toggleSkyfieldPlaybackLoop();
    advanceSkyfieldPlayback(2);

    expect(getSkyfieldPlayback().playing).toBe(true);
    expect(getSkyfieldPlaybackClockMs()).toBe(start);

    resetSkyfieldPlayback();

    expect(getSkyfieldPlayback().playing).toBe(false);
    expect(listener).toHaveBeenCalledWith();

    unsubscribe();
    unsubscribeFrames();
  });
});
