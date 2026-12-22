import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  setSkyfieldPlaybackSpeed,
  toggleSkyfieldPlaybackLoop,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldNavigation } from "./use-skyfield-navigation";

const BASE_PLAYBACK = {
  currentTimeMs: Date.parse("2026-12-01T00:00:00.000Z"),
  loop: true,
  playing: false,
  rangeEndMs: Date.parse("2026-12-31T23:59:59.000Z"),
  rangeStartMs: Date.parse("2026-12-01T00:00:00.000Z"),
  speed: "1d" as const,
};

const BASE_SETTINGS = {
  backgroundBottomColor: DEFAULT_OPTIONS.backgroundBottomColor,
  backgroundTopColor: DEFAULT_OPTIONS.backgroundTopColor,
  bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
  boundaries: DEFAULT_OPTIONS.boundaries,
  boundaryColor: DEFAULT_OPTIONS.boundaryColor,
  boundaryOpacity: DEFAULT_OPTIONS.boundaryOpacity,
  boundaryWidth: DEFAULT_OPTIONS.boundaryWidth,
  constellationCards: true,
  constellations: ["zodiac"],
  debug: false,
  ecliptic: true,
  eclipticColor: DEFAULT_OPTIONS.eclipticColor,
  eclipticOpacity: DEFAULT_OPTIONS.eclipticOpacity,
  eclipticWidth: DEFAULT_OPTIONS.eclipticWidth,
  faintestMagnitude: DEFAULT_OPTIONS.faintestMagnitude,
  latitudeDegrees: DEFAULT_OBSERVER.latitudeDegrees,
  lineColor: DEFAULT_OPTIONS.lineColor,
  lineOpacity: DEFAULT_OPTIONS.lineOpacity,
  lines: DEFAULT_OPTIONS.lines,
  lineWidth: DEFAULT_OPTIONS.lineWidth,
  longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
  off: false,
  pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
  rejectedKeys: [],
  signPie: false,
  signs: undefined,
  skyOpacity: DEFAULT_OPTIONS.skyOpacity,
  starCards: false,
  stars: true,
  starScale: DEFAULT_OPTIONS.starScale,
  verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
};

describe(useSkyfieldNavigation, () => {
  // The playback store is module-level, so it would reach later test files.
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    setSkyfieldPlaybackSpeed("1d");

    if (!getSkyfieldPlayback().loop) {
      toggleSkyfieldPlaybackLoop();
    }
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change: vi.fn(),
        controls: {
          toSkyParameterChange: () => ({}),
        },
        inputs: {},
        playback: BASE_PLAYBACK,
        settings: BASE_SETTINGS,
      }),
    );

    expect(result.current).toStrictEqual({
      playbackStrip: expect.objectContaining({
        names: ["2026-12-01 00:00 · 1d/s"],
        title: "Play",
      }) as unknown,
      strips: [
        expect.objectContaining({ names: ["45°"], title: "Altitude" }),
        expect.objectContaining({ names: ["-74°"], title: "Longitude" }),
        expect.objectContaining({ names: ["1×"], title: "Zoom" }),
      ],
    });
  });

  it("steps altitude, longitude, zoom, and playback speed, loop, and reset controls", () => {
    const change = vi.fn<(next: Record<string, unknown>) => void>();
    const wideSettings = { ...BASE_SETTINGS, verticalFieldOfViewDegrees: 225 };

    setSkyfieldPlaybackRange(
      BASE_PLAYBACK.rangeStartMs,
      BASE_PLAYBACK.rangeEndMs,
    );

    const { result } = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change,
        controls: {
          toSkyParameterChange: (key, value) => ({ [key]: value }),
        },
        inputs: {},
        playback: {
          ...BASE_PLAYBACK,
          currentTimeMs: Date.parse("2026-12-05T00:00:00.000Z"),
          loop: true,
          playing: true,
        },
        settings: wideSettings,
      }),
    );
    const { playbackStrip } = result.current;
    const [altitude, longitude, zoom] = result.current.strips;

    expect(zoom?.names).toStrictEqual(["0.4×"]);

    // Playback speed radio and Loop toggle (no Reset to start item in menu)
    expect(playbackStrip.menu.items.map((item) => item.label)).toContain(
      "Loop",
    );
    expect(playbackStrip.menu.items.map((item) => item.label)).not.toContain(
      "Reset to start",
    );

    playbackStrip.menu.onValueChange(["speed:1d", "playback:loop", "speed:6h"]);

    expect(getSkyfieldPlayback().speed).toBe("6h");

    playbackStrip.menu.onValueChange(["speed:1d"]);

    expect(getSkyfieldPlayback().loop).toBe(false);

    playbackStrip.facets[0]?.onPress?.();
    playbackStrip.facets[0]?.segments?.[1]?.onPress?.();

    expect(getSkyfieldPlayback().playing).toBe(false);

    altitude?.facets[0]?.onPress?.();
    altitude?.facets[0]?.segments?.[1]?.onPress?.();
    const altitudeSlider = altitude?.menu.inputs?.["skyfield.altBottom"];

    if (altitudeSlider?.kind === "slider") {
      altitudeSlider.onValueChange(25);
    }

    altitude?.menu.onValueChange(["preset:pole"]);
    altitude?.menu.onValueChange([]);
    altitude?.menu.onValueChange(["unknown"]);
    longitude?.facets[0]?.onPress?.();
    longitude?.facets[0]?.segments?.[1]?.onPress?.();
    zoom?.facets[0]?.onPress?.();
    zoom?.facets[0]?.segments?.[1]?.onPress?.();
    zoom?.menu.onValueChange(["preset:sky"]);
    zoom?.menu.onValueChange(["preset:ecliptic"]);
    zoom?.menu.onValueChange(["preset:default"]);
    zoom?.menu.onValueChange(["unknown"]);

    expect(change).toHaveBeenCalledWith({
      "skyfield.altBottom": 45,
      "skyfield.vFov": 450,
    });
    expect(change).toHaveBeenCalledWith({ "skyfield.altBottom": 45 });
    expect(change).toHaveBeenCalledWith({
      "skyfield.altBottom": undefined,
      "skyfield.vFov": undefined,
    });

    const minClamped = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: -45,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        inputs: {},
        playback: BASE_PLAYBACK,
        settings: {
          ...wideSettings,
          bottomAltitudeDegrees: -90,
          verticalFieldOfViewDegrees: 450,
        },
      }),
    );
    const maxClamped = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 135,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        inputs: {},
        playback: BASE_PLAYBACK,
        settings: {
          ...wideSettings,
          bottomAltitudeDegrees: 90,
          verticalFieldOfViewDegrees: 7.5,
        },
      }),
    );
    const zoomed = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        inputs: {},
        playback: BASE_PLAYBACK,
        settings: { ...wideSettings, verticalFieldOfViewDegrees: 60 },
      }),
    );
    const uninitialized = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        inputs: {},
        playback: { ...BASE_PLAYBACK, currentTimeMs: 0 },
        settings: wideSettings,
      }),
    );

    expect(uninitialized.result.current.playbackStrip.names).toStrictEqual([
      "— · 1d/s",
    ]);

    expect(
      minClamped.result.current.playbackStrip.facets[0]?.segments?.[1]?.onPress,
    ).toBeUndefined();
    expect(
      minClamped.result.current.strips[0]?.facets[0]?.onPress,
    ).toBeUndefined();
    expect(
      minClamped.result.current.strips[2]?.facets[0]?.onPress,
    ).toBeUndefined();
    expect(
      maxClamped.result.current.strips[0]?.facets[0]?.segments?.[1]?.onPress,
    ).toBeUndefined();
    expect(
      maxClamped.result.current.strips[2]?.facets[0]?.segments?.[1]?.onPress,
    ).toBeUndefined();
    expect(zoomed.result.current.strips[2]?.names).toStrictEqual(["1.5×"]);
  });
});
