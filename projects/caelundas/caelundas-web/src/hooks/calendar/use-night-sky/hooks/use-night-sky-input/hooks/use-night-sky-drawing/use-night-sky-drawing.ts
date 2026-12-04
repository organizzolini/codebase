import { useMemo } from "react";

import {
  DEFAULT_CONSTELLATIONS,
  REDUCED_MOTION_QUERY,
} from "../../../../night-sky.constants";

import type { NightSkyInput } from "../../../../../../../graphql/generated/operations";
import type {
  NightSkyDrawing,
  NightSkyOverrides,
} from "../../../../use-night-sky.types";
import type { WindowSize } from "../../../use-window-size/use-window-size.types";
import type { UseConstellationNamesResult } from "./use-night-sky-drawing.types";
import type { z } from "zod";

// 🧩 Hook

/**
 * Holds toNightSkyInput, toNightSkyDrawing, subscribeToReducedMotion, readNumber, normalizeConstellationName, readConstellationNames.
 */
export function useNightSkyDrawing(): UseConstellationNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Writes the backdrop's settings as the API's night sky input. */
    const toNightSkyInput = (
      overrides: NightSkyDrawing,
      view: Readonly<{ size: WindowSize; still: boolean }>,
    ): NightSkyInput => {
      return {
        backgroundBottomColor: overrides.backgroundBottomColor,
        backgroundTopColor: overrides.backgroundTopColor,
        bottomAltitudeDegrees: overrides.bottomAltitudeDegrees,
        constellations:
          overrides.constellations.length === 0
            ? ["none"]
            : [...overrides.constellations],
        debug: overrides.debug,
        ecliptic: overrides.ecliptic,
        eclipticColor: overrides.eclipticColor,
        eclipticOpacity: overrides.eclipticOpacity,
        eclipticWidth: overrides.eclipticWidth,
        faintestMagnitude: overrides.faintestMagnitude,
        height: Math.round(view.size.height),
        latitudeDegrees: overrides.latitudeDegrees,
        lineColor: overrides.lineColor,
        lineOpacity: overrides.lineOpacity,
        lineWidth: overrides.lineWidth,
        longitudeDegrees: overrides.longitudeDegrees,
        pixelsPerSecond: overrides.pixelsPerSecond,
        starScale: overrides.starScale,
        still: view.still,
        verticalFieldOfViewDegrees: overrides.verticalFieldOfViewDegrees,
        width: Math.round(view.size.width),
      };
    };
    /** The link's settings but its opacities, which the page applies. */
    const toNightSkyDrawing = (
      overrides: NightSkyOverrides,
    ): NightSkyDrawing => {
      const { skyOpacity: _sky, ...drawing } = overrides;

      return drawing;
    };
    /**
     * Calls back when the preference changes, in the shape `useSyncExternalStore` subscribes with.
     */
    const subscribeToReducedMotion = (onChange: () => void): (() => void) => {
      const list = globalThis.matchMedia(REDUCED_MOTION_QUERY);

      list.addEventListener("change", onChange);

      return () => {
        list.removeEventListener("change", onChange);
      };
    };
    /**
     * Reads a number the schema accepts, or the fallback.
     */
    const readNumber = (
      value: unknown,
      schema: z.ZodNumber,
      fallback: number,
    ): number => {
      return schema.catch(fallback).parse(value);
    };
    /**
     * A constellation's name as a link writes it, lower case with underscores.
     */
    const normalizeConstellationName = (name: string): string => {
      return name
        .trim()
        .toLowerCase()
        .replaceAll(/[\s-]+/gu, "_");
    };
    /**
     * Reads `skyfield.constellations`: a comma list of names, `all`, `zodiac` or `none`.
     */
    const readConstellationNames = (value: unknown): readonly string[] => {
      if (typeof value !== "string") {
        return DEFAULT_CONSTELLATIONS;
      }

      const names = value
        .split(",")
        .map((name) => normalizeConstellationName(name))
        .filter((name) => name !== "");

      return names.includes("none") ? [] : names;
    };

    return {
      normalizeConstellationName,
      readConstellationNames,
      readNumber,
      subscribeToReducedMotion,
      toNightSkyDrawing,
      toNightSkyInput,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
