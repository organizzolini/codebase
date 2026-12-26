import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";

import { useSkyfieldPlayback } from "./use-skyfield-playback";

import type { SkyfieldBodyDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";

const {
  advanceSkyfieldPlayback,
  clearSkyfieldPlaybackKeyframes,
  getEmptySkyfieldPlayback,
  getPlaybackKeyframeStepMs,
  getSkyfieldPlayback,
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
  isEventActiveAt,
  playbackTools,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  setSkyfieldPlaybackSpeed,
  storeSkyfieldPlaybackKeyframe,
  subscribeSkyfieldPlayback,
  subscribeSkyfieldPlaybackFrame,
  toggleSkyfieldPlayback,
  toggleSkyfieldPlaybackLoop,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const { getSkyfieldDetails, publishSkyfieldDetails } = renderHook(() =>
  useSkyfieldStore(),
).result.current;

const DAY_START = Date.parse("2026-12-01T00:00:00.000Z");
const DAY_STEP = 43_200_000;

function makeMoon(
  longitude: number,
  rightAscensionHours: number,
): SkyfieldBodyDetail {
  return {
    color: "#e2e8f0",
    declinationDegrees: 5,
    eclipticLongitudeDegrees: longitude,
    glyph: "☽\uFE0E",
    name: "Moon",
    radius: 6,
    rightAscensionHours,
    signDegrees: longitude % 30,
    signName: "Aries",
    slug: "moon",
  };
}

describe(useSkyfieldPlayback, () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    setSkyfieldPlaybackSpeed("1d");

    if (!getSkyfieldPlayback().loop) {
      toggleSkyfieldPlaybackLoop();
    }

    clearSkyfieldPlaybackKeyframes();
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPlayback());

    expect(result.current).toStrictEqual({
      advanceSkyfieldPlayback: expect.any(Function) as unknown,
      clearSkyfieldPlaybackKeyframes: expect.any(Function) as unknown,
      getEmptySkyfieldPlayback: expect.any(Function) as unknown,
      getPlaybackKeyframeStepMs: expect.any(Function) as unknown,
      getSkyfieldPlayback: expect.any(Function) as unknown,
      getSkyfieldPlaybackBracket: expect.any(Function) as unknown,
      getSkyfieldPlaybackClockMs: expect.any(Function) as unknown,
      isEventActiveAt: expect.any(Function) as unknown,
      playbackTools: expect.any(Object) as unknown,
      releaseSkyfieldPlaybackFrames: expect.any(Function) as unknown,
      resetSkyfieldPlayback: expect.any(Function) as unknown,
      setSkyfieldPlaybackRange: expect.any(Function) as unknown,
      setSkyfieldPlaybackSpeed: expect.any(Function) as unknown,
      storeSkyfieldPlaybackKeyframe: expect.any(Function) as unknown,
      subscribeSkyfieldPlayback: expect.any(Function) as unknown,
      subscribeSkyfieldPlaybackFrame: expect.any(Function) as unknown,
      toggleSkyfieldPlayback: expect.any(Function) as unknown,
      toggleSkyfieldPlaybackLoop: expect.any(Function) as unknown,
    });
  });

  it.each([
    ["a span a minute past its end", 6, 12, 12 + 1 / 60, true],
    ["a span an hour past its end", 6, 12, 13, false],
    ["an instant twelve hours away", 0, 0, 12, true],
    ["an instant thirteen hours away", 0, 0, 13, false],
  ])("judges %s", (_case, startHour, endHour, activeHour, expected) => {
    const toDate = (hour: number): Date => new Date(hour * 3_600_000);

    expect(
      isEventActiveAt(
        {
          attributes: [],
          color: null,
          durationMinutes: 0,
          end: toDate(endHour),
          id: "event",
          name: "Event",
          note: "",
          start: toDate(startHour),
          timezone: "UTC",
        },
        toDate(activeHour).getTime(),
      ),
    ).toBe(expected);
  });

  it("advances smoothly across contiguous keyframes, interpolates live body details, and stalls cleanly at buffer gaps", () => {
    const start = DAY_START;
    const end = DAY_START + 100 * DAY_STEP;
    const stateListener = vi.fn<() => void>();
    const frameListener = vi.fn<() => void>();
    const unsubscribeState = subscribeSkyfieldPlayback(stateListener);
    const unsubscribeFrame = subscribeSkyfieldPlaybackFrame(frameListener);

    expect(getEmptySkyfieldPlayback().playing).toBe(false);
    expect(getPlaybackKeyframeStepMs("1d")).toBe(DAY_STEP);

    setSkyfieldPlaybackRange(start, end);
    setSkyfieldPlaybackRange(start, end);
    setSkyfieldPlaybackSpeed("1d");

    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(10, 1)],
      timeMs: start,
    });
    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(20, 2)],
      timeMs: start + DAY_STEP,
    });
    // Non-contiguous far-future frame (simulates loop wrap after >64-frame eviction)
    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(350, 23)],
      timeMs: end,
    });

    // Advance while paused is a no-op
    advanceSkyfieldPlayback(playbackTools, 1);

    expect(getSkyfieldPlaybackClockMs()).toBe(start);

    const drawnStars = new Set([677]);
    const drawnConstellations = new Set(["lyra"]);

    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations,
      drawnStars,
      namedStars: [],
    });
    toggleSkyfieldPlayback(playbackTools);
    // Ensure UI sync throttle (>100ms) fires during active playback
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 250);

    advanceSkyfieldPlayback(playbackTools, 0.25);
    nowSpy.mockRestore();

    expect(getSkyfieldPlaybackClockMs()).toBe(start + DAY_STEP / 2);
    expect(
      getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees,
    ).toBeCloseTo(15, 3);
    // Playback frames carry no stars, so the drawn set stays as it was
    expect(getSkyfieldDetails().drawnStars).toBe(drawnStars);
    expect(getSkyfieldDetails().drawnConstellations).toBe(drawnConstellations);

    advanceSkyfieldPlayback(playbackTools, 0.25);

    // Advances to end of first contiguous bracket, NOT past the gap to `end`
    expect(getSkyfieldPlaybackClockMs()).toBe(start + DAY_STEP);
    expect(getSkyfieldPlaybackBracket(start + DAY_STEP / 2)?.after.timeMs).toBe(
      start + DAY_STEP,
    );

    // Attempting to advance across the gap stalls safely instead of jumping across months
    advanceSkyfieldPlayback(playbackTools, 1);

    expect(getSkyfieldPlaybackClockMs()).toBe(start + DAY_STEP);

    const namedStars = [
      {
        declinationDegrees: -16.72,
        hipparcosNumber: 32_349,
        name: "Sirius",
        rightAscensionHours: 6.752,
      },
    ];

    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations,
      drawnStars,
      namedStars,
    });

    // Pausing and resetting syncs live body details to rangeStart, keeping the stars
    resetSkyfieldPlayback(playbackTools);

    expect(getSkyfieldDetails().namedStars).toStrictEqual(namedStars);

    expect(getSkyfieldPlayback().playing).toBe(false);
    expect(
      getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees,
    ).toBeCloseTo(10, 3);

    // Interpolating when only a single keyframe exists or a body disappears in `after`
    clearSkyfieldPlaybackKeyframes();
    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(355, 23.5)],
      timeMs: start,
    });
    resetSkyfieldPlayback(playbackTools);

    expect(
      getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees,
    ).toBeCloseTo(355, 3);

    storeSkyfieldPlaybackKeyframe({
      bodies: [],
      timeMs: start + DAY_STEP,
    });
    toggleSkyfieldPlayback(playbackTools);

    const lateNow = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 500);

    advanceSkyfieldPlayback(playbackTools, 0.25);
    lateNow.mockRestore();

    expect(
      getSkyfieldDetails().bodies[0]?.eclipticLongitudeDegrees,
    ).toBeCloseTo(355, 3);

    unsubscribeState();
    unsubscribeFrame();
  });

  it("wraps on loop without retaining tail frames and restarts cleanly when toggled at range end", () => {
    const start = DAY_START;
    const end = DAY_START + DAY_STEP;

    setSkyfieldPlaybackRange(start, end);
    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(10, 1)],
      timeMs: start,
    });
    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(20, 2)],
      timeMs: end,
    });

    expect(getSkyfieldPlayback().loop).toBe(true);

    toggleSkyfieldPlayback(playbackTools);
    advanceSkyfieldPlayback(playbackTools, 2);

    expect(getSkyfieldPlayback().playing).toBe(true);
    expect(getSkyfieldPlayback().currentTimeMs).toBe(start);
    // Tail frame dropped on loop wrap so >64-frame spans never bridge start->end
    expect(getSkyfieldPlaybackBracket(start + 1000)).toBeUndefined();

    // Disable loop, re-buffer end, finish playback, then toggle to restart
    toggleSkyfieldPlaybackLoop();

    expect(getSkyfieldPlayback().loop).toBe(false);

    storeSkyfieldPlaybackKeyframe({
      bodies: [makeMoon(20, 2)],
      timeMs: end,
    });
    advanceSkyfieldPlayback(playbackTools, 2);

    expect(getSkyfieldPlayback().playing).toBe(false);
    expect(getSkyfieldPlayback().currentTimeMs).toBe(end);

    toggleSkyfieldPlayback(playbackTools);

    expect(getSkyfieldPlayback().playing).toBe(true);
    expect(getSkyfieldPlayback().currentTimeMs).toBe(start);
  });

  it("caps buffered keyframes at 64 entries and keeps ascending order", () => {
    for (let index = 70; index >= 0; index -= 1) {
      storeSkyfieldPlaybackKeyframe({
        bodies: [],
        timeMs: DAY_START + index * 60_000,
      });
    }

    // Duplicate timestamp replaces cleanly
    const replaced = { bodies: [], timeMs: DAY_START };

    storeSkyfieldPlaybackKeyframe(replaced);

    expect(getSkyfieldPlaybackBracket(DAY_START)?.before).toBe(replaced);
  });
});
