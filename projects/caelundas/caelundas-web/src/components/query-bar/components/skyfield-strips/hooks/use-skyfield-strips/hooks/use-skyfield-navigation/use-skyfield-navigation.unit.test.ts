import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldNavigation } from "./use-skyfield-navigation";

import type { SkyfieldOverrides } from "../../../../../../../skyfield/hooks/use-skyfield/use-skyfield.types";
import type { QueryStripModel } from "@codebase/presentation";
import type { Mock } from "vitest";

type SkyfieldMap = Pick<SkyfieldOverrides, "pole" | "projection">;

const {
  getSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  setSkyfieldPlaybackSpeed,
  toggleSkyfieldPlaybackLoop,
} = renderHook(() => useSkyfieldPlayback()).result.current;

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
  lineColor: DEFAULT_OPTIONS.lineColor,
  lineOpacity: DEFAULT_OPTIONS.lineOpacity,
  lines: DEFAULT_OPTIONS.lines,
  lineWidth: DEFAULT_OPTIONS.lineWidth,
  longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
  off: false,
  pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
  pole: DEFAULT_OPTIONS.pole,
  projection: DEFAULT_OPTIONS.projection,
  rejectedKeys: [],
  signPie: false,
  signs: undefined,
  skyOpacity: DEFAULT_OPTIONS.skyOpacity,
  standardParallelDegrees: DEFAULT_OPTIONS.standardParallelDegrees,
  starCards: false,
  stars: true,
  starScale: DEFAULT_OPTIONS.starScale,
  verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
};

/** The strips of a map, with what they write. */
function drawStrips(settings: Partial<SkyfieldMap>): {
  change: Mock<(next: Record<string, unknown>) => void>;
  strips: readonly QueryStripModel[];
} {
  const change = vi.fn<(next: Record<string, unknown>) => void>();
  const { result } = renderHook(() =>
    useSkyfieldNavigation({
      centerAltitude: 0,
      change,
      controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
      playback: BASE_PLAYBACK,
      settings: { ...BASE_SETTINGS, ...settings },
    }),
  );

  return { change, strips: result.current.strips };
}

/** What a stepper's value button says. */
function toValue(strip: QueryStripModel | undefined): string | undefined {
  return strip?.facets[0]?.segments?.[0]?.label;
}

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
        playback: BASE_PLAYBACK,
        settings: BASE_SETTINGS,
      }),
    );

    expect(result.current).toStrictEqual({
      formatZoom: expect.any(Function) as unknown,
      playbackStrip: expect.objectContaining({ title: "Play" }) as unknown,
      strips: [
        expect.objectContaining({ title: "Altitude" }),
        expect.objectContaining({ title: "Longitude" }),
        expect.objectContaining({ title: "Zoom" }),
      ],
      timestamp: "2026-12-01 00:00",
    });
    expect(
      [result.current.playbackStrip, ...result.current.strips].map((strip) =>
        toValue(strip),
      ),
    ).toStrictEqual(["2026-12-01 00:00 · 1d/s", "45°", "-74°", "1×"]);
  });

  it.each([
    ["orthographic", -135],
    ["gnomonic", -135],
    ["equirectangular", -90],
  ] as const)("steps a %s map no lower than %d", (projection, lowest) => {
    const change = vi.fn<(next: Record<string, unknown>) => void>();
    const stepDown = (
      bottomAltitudeDegrees: number,
    ): (() => void) | undefined =>
      renderHook(() =>
        useSkyfieldNavigation({
          centerAltitude: 0,
          change,
          controls: {
            toSkyParameterChange: (key, value) => ({ [key]: value }),
          },
          playback: BASE_PLAYBACK,
          settings: { ...BASE_SETTINGS, bottomAltitudeDegrees, projection },
        }),
      ).result.current.strips[0]?.facets[0]?.onPress;

    stepDown(lowest + 1)?.();

    expect(change).toHaveBeenCalledWith({ "skyfield.altBottom": lowest });
    expect(stepDown(lowest)).toBeUndefined();
  });

  it.each([
    ["stereographic", 440, 450],
    ["equirectangular", 740, 750],
    ["hammer", 740, 750],
  ] as const)("zooms a %s map out from %d° to %d°", (projection, from, to) => {
    const change = vi.fn<(next: Record<string, unknown>) => void>();
    const zoomOut = (
      verticalFieldOfViewDegrees: number,
    ): (() => void) | undefined =>
      renderHook(() =>
        useSkyfieldNavigation({
          centerAltitude: 0,
          change,
          controls: {
            toSkyParameterChange: (key, value) => ({ [key]: value }),
          },
          playback: BASE_PLAYBACK,
          settings: {
            ...BASE_SETTINGS,
            projection,
            verticalFieldOfViewDegrees,
          },
        }),
      ).result.current.strips.at(-1)?.facets[0]?.onPress;

    zoomOut(from)?.();

    expect(change).toHaveBeenCalledExactlyOnceWith({ "skyfield.vFov": to });
    expect(zoomOut(to)).toBeUndefined();
  });

  it.each(["north", "south"] as const)(
    "centers the %s pole the map is drawn about",
    (pole) => {
      const { change, strips } = drawStrips({ pole });
      const menu = strips[0]?.menu;

      expect(menu?.items[0]).toMatchObject({
        label: "Center pole (90°)",
        note: `Center the celestial ${pole} pole and the sky around it.`,
      });

      menu?.onValueChange(["preset:center"]);

      expect(change).toHaveBeenCalledExactlyOnceWith({
        "skyfield.altBottom": 45,
      });
    },
  );

  it("centers the equator of a cylindrical map, from -90° to 90°", () => {
    const { change, strips } = drawStrips({ projection: "mercator" });
    const menu = strips[0]?.menu;

    expect(menu?.items.map(({ label }) => label)).toStrictEqual([
      "Center equator (0°)",
      "Center declination",
    ]);
    expect(menu?.items[1]?.input).toMatchObject({ maximum: 90, minimum: -90 });

    menu?.onValueChange(["preset:center"]);

    expect(change).toHaveBeenCalledExactlyOnceWith({ "skyfield.altBottom": 0 });
  });

  it.each(["mollweide", "hammer"] as const)(
    "disables the altitude of a %s map, still the first strip",
    (projection) => {
      const { strips } = drawStrips({ projection });
      const [facet] = strips[0]?.facets ?? [];

      expect(strips[0]?.title).toBe("Altitude");
      expect(strips[0]?.menu).toBeUndefined();
      expect(facet?.onPress).toBeUndefined();
      expect(
        facet?.segments?.map(({ menu, onPress }) => menu ?? onPress),
      ).toStrictEqual([undefined, undefined]);
      expect(facet?.segments?.[0]?.disabled).toBe(true);
    },
  );

  it.each([
    [
      "stereographic",
      "Full sky (0.2×)",
      { "skyfield.altBottom": 45, "skyfield.vFov": 450 },
    ],
    [
      "mercator",
      "Full sky (0.12×)",
      { "skyfield.altBottom": 0, "skyfield.vFov": 750 },
    ],
    ["hammer", "Full sky (0.12×)", { "skyfield.vFov": 750 }],
  ] as const)("zooms a %s map out with %s", (projection, label, written) => {
    const { change, strips } = drawStrips({ projection });
    const menu = strips[2]?.menu;

    expect(menu?.items[0]?.label).toBe(label);

    menu?.onValueChange(["preset:sky"]);

    expect(change).toHaveBeenCalledExactlyOnceWith(written);
  });

  it("offers the whole ecliptic only where centering a pole shows it", () => {
    const listPresets = (
      projection: SkyfieldMap["projection"],
    ): (string | undefined)[] =>
      drawStrips({ projection }).strips[2]?.menu?.items.map(
        ({ value }) => value,
      ) ?? [];

    expect(listPresets("stereographic")).toContain("preset:ecliptic");
    expect(listPresets("orthographic")).not.toContain("preset:ecliptic");
    expect(listPresets("equirectangular")).not.toContain("preset:ecliptic");
    expect(listPresets("mollweide")).not.toContain("preset:ecliptic");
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

    expect(toValue(zoom)).toBe("0.4×");

    // Playback speed radio and Loop toggle (no Reset to start item in menu)
    expect(playbackStrip.menu?.items.map((item) => item.label)).toContain(
      "Loop",
    );
    expect(playbackStrip.menu?.items.map((item) => item.label)).not.toContain(
      "Reset to start",
    );

    playbackStrip.menu?.onValueChange([
      "speed:1d",
      "playback:loop",
      "speed:6h",
    ]);

    expect(getSkyfieldPlayback().speed).toBe("6h");

    playbackStrip.menu?.onValueChange(["speed:1d"]);

    expect(getSkyfieldPlayback().loop).toBe(false);

    playbackStrip.facets[0]?.onPress?.();
    playbackStrip.facets[0]?.segments?.[1]?.onPress?.();

    expect(getSkyfieldPlayback().playing).toBe(false);

    altitude?.facets[0]?.onPress?.();
    altitude?.facets[0]?.segments?.[1]?.onPress?.();
    const altitudeSlider = altitude?.menu?.items.find(
      (item) => item.value === "skyfield.altBottom",
    )?.input;

    expect(altitudeSlider).toMatchObject({
      maximum: 270,
      minimum: -90,
      value: wideSettings.bottomAltitudeDegrees + 45,
    });

    if (altitudeSlider?.kind === "slider") {
      altitudeSlider.onValueChange(25);
    }

    // 25° in the middle is 20 below the link's default.
    expect(change).toHaveBeenCalledWith({ "skyfield.altBottom": -20 });

    altitude?.menu?.onValueChange(["preset:center"]);
    altitude?.menu?.onValueChange([]);
    altitude?.menu?.onValueChange(["unknown"]);
    longitude?.facets[0]?.onPress?.();
    longitude?.facets[0]?.segments?.[1]?.onPress?.();
    zoom?.facets[0]?.onPress?.();
    zoom?.facets[0]?.segments?.[1]?.onPress?.();
    zoom?.menu?.onValueChange(["preset:sky"]);
    zoom?.menu?.onValueChange(["preset:ecliptic"]);
    zoom?.menu?.onValueChange(["preset:default"]);
    zoom?.menu?.onValueChange(["unknown"]);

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
        playback: BASE_PLAYBACK,
        settings: {
          ...wideSettings,
          bottomAltitudeDegrees: -135,
          verticalFieldOfViewDegrees: 450,
        },
      }),
    );
    const maxClamped = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 135,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        playback: BASE_PLAYBACK,
        settings: {
          ...wideSettings,
          bottomAltitudeDegrees: 225,
          verticalFieldOfViewDegrees: 7.5,
        },
      }),
    );
    const zoomed = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        playback: BASE_PLAYBACK,
        settings: { ...wideSettings, verticalFieldOfViewDegrees: 60 },
      }),
    );
    const uninitialized = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change,
        controls: { toSkyParameterChange: (key, value) => ({ [key]: value }) },
        playback: { ...BASE_PLAYBACK, currentTimeMs: 0 },
        settings: wideSettings,
      }),
    );

    expect(toValue(uninitialized.result.current.playbackStrip)).toBe(
      "— · 1d/s",
    );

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
    expect(toValue(zoomed.result.current.strips[2])).toBe("1.5×");
  });
});
