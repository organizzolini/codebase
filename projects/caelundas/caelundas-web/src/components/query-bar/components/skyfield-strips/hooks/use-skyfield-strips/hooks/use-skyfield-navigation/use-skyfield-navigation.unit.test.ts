import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldNavigation } from "./use-skyfield-navigation";

describe(useSkyfieldNavigation, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldNavigation({
        centerAltitude: 45,
        change: vi.fn(),
        controls: {
          toSkyParameterChange: () => ({}),
        },
        inputs: {},
        settings: {
          aspects: undefined,
          backgroundBottomColor: DEFAULT_OPTIONS.backgroundBottomColor,
          backgroundTopColor: DEFAULT_OPTIONS.backgroundTopColor,
          bodies: undefined,
          bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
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
          verticalFieldOfViewDegrees:
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
        },
      }),
    );

    expect(result.current).toStrictEqual({
      strips: [
        expect.objectContaining({ names: ["45°"], title: "Altitude" }),
        expect.objectContaining({ names: ["-74°"], title: "Longitude" }),
        expect.objectContaining({ names: ["1×"], title: "Zoom" }),
      ],
    });
  });
});
