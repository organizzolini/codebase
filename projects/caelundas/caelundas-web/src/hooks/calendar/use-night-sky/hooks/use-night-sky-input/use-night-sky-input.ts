import { useMemo } from "react";

import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  POLE_MARGIN_DEGREES,
} from "../../night-sky.constants";
import { useNightSkyColors } from "../use-night-sky-colors/use-night-sky-colors";

import { useNightSkyDrawing } from "./hooks/use-night-sky-drawing/use-night-sky-drawing";
import { useNightSkyOverrides } from "./hooks/use-night-sky-overrides/use-night-sky-overrides";
import { useStrokes } from "./hooks/use-strokes/use-strokes";

import type { FieldOfViewMeasurements } from "../../night-sky.types";
import type { UseNightSkyInputResult } from "./use-night-sky-input.types";

// 🧩 Hook

/**
 * Reads, checks and draws the night sky's input.
 */
export function useNightSkyInput(): UseNightSkyInputResult {
  // 🪝 Hooks

  const {
    normalizeConstellationName,
    readConstellationNames,
    readNumber,
    subscribeToReducedMotion,
    toNightSkyDrawing,
    toNightSkyInput,
  } = useNightSkyDrawing();

  const { normalizeHexadecimalColor } = useNightSkyColors();

  const { clampNumber, readStrokes } = useStrokes({
    normalizeHexadecimalColor,
  });

  const { isReducedMotion, omitOldSkyKeys, readNightSkyOverrides } =
    useNightSkyOverrides({
      clampNumber,
      normalizeHexadecimalColor,
      readConstellationNames,
      readNumber,
      readStrokes,
    });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Whether the window cut the field of view beyond the margin. */
    const isFieldOfViewCut = (
      measurements: Readonly<FieldOfViewMeasurements>,
      requestedDegrees: number,
    ): boolean => {
      return (
        measurements.fieldOfViewClamped &&
        requestedDegrees - measurements.fieldOfViewLimitDegrees >
          POLE_MARGIN_DEGREES
      );
    };
    /** The names a link asks for that name no figure. */
    const findUnknownConstellationNames = (
      names: readonly string[],
    ): string[] => {
      const known = new Set<string>(CONSTELLATION_WORDS);

      for (const constellation of CONSTELLATIONS) {
        known.add(normalizeConstellationName(constellation.name));
      }

      return names.filter((name) => !known.has(name));
    };
    /** What to warn of once about a link's ignored keys. */
    const describeNightSkyProblems = (
      rejectedKeys: readonly string[],
      unknownNames: readonly string[],
    ): string[] => {
      return [
        ...rejectedKeys.map(
          (key) => `The night sky ignored ${key}, whose value does not parse`,
        ),
        ...unknownNames.map(
          (name) => `The night sky has no constellation named ${name}`,
        ),
      ];
    };

    return {
      describeNightSkyProblems,
      findUnknownConstellationNames,
      isFieldOfViewCut,
      isReducedMotion,
      normalizeConstellationName,
      omitOldSkyKeys,
      readNightSkyOverrides,
      subscribeToReducedMotion,
      toNightSkyDrawing,
      toNightSkyInput,
    };
  }, [
    toNightSkyInput,
    toNightSkyDrawing,
    subscribeToReducedMotion,
    normalizeConstellationName,
    readNightSkyOverrides,
    omitOldSkyKeys,
    isReducedMotion,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
