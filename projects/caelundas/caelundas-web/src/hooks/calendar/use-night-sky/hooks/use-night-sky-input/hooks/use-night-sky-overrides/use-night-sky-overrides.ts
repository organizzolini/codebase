import { useMemo } from "react";
import { z } from "zod";

import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  OPACITY_RANGE,
  REDUCED_MOTION_QUERY,
} from "../../../../night-sky.constants";

import type { CalendarSearch } from "../../../../../use-calendar-search/calendar-search.types";
import type { NightSkyOverrides } from "../../../../use-night-sky.types";
import type {
  UseNightSkyOverridesDependencies,
  UseReducedMotionResult,
} from "./use-night-sky-overrides.types";

// 🧩 Hook

/**
 * Holds readNightSkyOverrides, omitOldSkyKeys, isReducedMotion.
 */
export function useNightSkyOverrides(
  dependencies: Readonly<UseNightSkyOverridesDependencies>,
): UseReducedMotionResult {
  // 🪝 Hooks
  const {
    clampNumber,
    normalizeHexadecimalColor,
    readConstellationNames,
    readNumber,
    readStrokes,
  } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Reads the backdrop's settings from the link. */
    const readNightSkyOverrides = (
      search: Readonly<Record<string, unknown>>,
    ): NightSkyOverrides => {
      return {
        backgroundBottomColor: normalizeHexadecimalColor(
          search["skyfield.bottom"],
          DEFAULT_OPTIONS.backgroundBottomColor,
        ),
        backgroundTopColor: normalizeHexadecimalColor(
          search["skyfield.top"],
          DEFAULT_OPTIONS.backgroundTopColor,
        ),
        bottomAltitudeDegrees: readNumber(
          search["skyfield.altBottom"],
          z.number().min(MINIMUM_BOTTOM_ALTITUDE_DEGREES).max(89),
          DEFAULT_OPTIONS.bottomAltitudeDegrees,
        ),
        constellations: readConstellationNames(
          search["skyfield.constellations"],
        ),
        debug: z
          .boolean()
          .catch(DEFAULT_OPTIONS.debug)
          .parse(search["skyfield.debug"]),
        ecliptic: z
          .boolean()
          .catch(DEFAULT_OPTIONS.ecliptic)
          .parse(search["skyfield.ecliptic"]),
        faintestMagnitude: readNumber(
          search["skyfield.maxMag"],
          z.number().min(-2).max(12),
          DEFAULT_OPTIONS.faintestMagnitude,
        ),
        ...readStrokes(search),
        latitudeDegrees: readNumber(
          search["skyfield.lat"],
          z.number().min(-90).max(90),
          DEFAULT_OBSERVER.latitudeDegrees,
        ),
        longitudeDegrees: readNumber(
          search["skyfield.lon"],
          z.number().min(-360).max(360),
          DEFAULT_OBSERVER.longitudeDegrees,
        ),
        off: search["skyfield"] === "off",
        pixelsPerSecond: readNumber(
          search["skyfield.pixelsPerSecond"],
          z.number().positive().max(1000),
          DEFAULT_OPTIONS.pixelsPerSecond,
        ),
        skyOpacity: clampNumber(
          search["skyfield.opacity"],
          OPACITY_RANGE,
          DEFAULT_OPTIONS.skyOpacity,
        ),
        starScale: readNumber(
          search["skyfield.starScale"],
          z.number().positive().max(10),
          DEFAULT_OPTIONS.starScale,
        ),
        verticalFieldOfViewDegrees: readNumber(
          search["skyfield.vFov"],
          z.number().positive().max(90),
          DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
        ),
      };
    };
    /** A link without the old `sky` spelling of the skyfield keys. */
    const omitOldSkyKeys = (
      search: Partial<CalendarSearch>,
    ): Partial<CalendarSearch> => {
      return Object.fromEntries(
        Object.entries(search).filter(
          ([key]) => key !== "sky" && !key.startsWith("sky."),
        ),
      );
    };
    /**
     * Whether the page asks for reduced motion.
     */
    const isReducedMotion = (): boolean => {
      return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
    };

    return { isReducedMotion, omitOldSkyKeys, readNightSkyOverrides };
  }, [
    normalizeHexadecimalColor,
    readNumber,
    readConstellationNames,
    readStrokes,
    clampNumber,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
