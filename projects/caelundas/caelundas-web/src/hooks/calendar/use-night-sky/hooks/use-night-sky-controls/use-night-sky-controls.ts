import { useMemo } from "react";

import { useZodiacWhole } from "./hooks/use-zodiac-whole/use-zodiac-whole";

import type { ConstellationListing } from "../../night-sky.types";
import type { SkySearchChange } from "./night-sky-controls.types";
import type {
  UseNightSkyControlsDependencies,
  UseNightSkyControlsResult,
} from "./use-night-sky-controls.types";

// 🧩 Hook

/**
 * Changes the sky's settings and its figures.
 */
export function useNightSkyControls(
  dependencies: Readonly<UseNightSkyControlsDependencies>,
): UseNightSkyControlsResult {
  const { normalizeConstellationName } = dependencies;

  // 🪝 Hooks
  const {
    isZodiacWhole,
    listShownFigures,
    toResetChange,
    toSkyParameterChange,
    toVisibilityChange,
  } = useZodiacWhole({ normalizeConstellationName });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Each shown figure's name, but the zodiac's when named as a whole. */
    const nameEach = (
      shown: ReadonlySet<string>,
      listing: readonly ConstellationListing[],
      skipZodiac: boolean,
    ): string[] => {
      const named: string[] = [];

      for (const constellation of listing) {
        if (
          shown.has(constellation.name) &&
          !(skipZodiac && constellation.zodiac)
        ) {
          named.push(normalizeConstellationName(constellation.name));
        }
      }

      return named;
    };
    /** Shows or hides one constellation's figure among those chosen. */
    const toggleFigure = (
      words: readonly string[],
      listing: readonly ConstellationListing[],
      name: string,
    ): string[] => {
      const shown = listShownFigures(words, listing);

      if (shown.has(name)) {
        shown.delete(name);
      } else {
        shown.add(name);
      }

      if (listing.length > 0 && shown.size === listing.length) {
        return ["all"];
      }

      const zodiacWhole = isZodiacWhole(shown, listing);
      const named = nameEach(shown, listing, zodiacWhole);

      return zodiacWhole ? ["zodiac", ...named] : named;
    };
    /** The change that hides or draws the ecliptic. */
    const toEclipticChange = (visible: boolean): SkySearchChange => {
      return { "skyfield.ecliptic": visible ? undefined : false };
    };
    /** The change that writes a choice of figures, `all` being the default. */
    const toConstellationsChange = (
      words: readonly string[],
    ): SkySearchChange => {
      if (words.length === 1 && words[0] === "all") {
        return { "skyfield.constellations": undefined };
      }

      return {
        "skyfield.constellations":
          words.length === 0 ? "none" : words.join(","),
      };
    };
    /** Rounds a slider's value to the decimals of its step. */
    const roundToStep = (value: number, step: number): number => {
      const decimals = String(step).split(".")[1]?.length ?? 0;

      return Number(value.toFixed(decimals));
    };

    return {
      listShownFigures,
      roundToStep,
      toConstellationsChange,
      toEclipticChange,
      toggleFigure,
      toResetChange,
      toSkyParameterChange,
      toVisibilityChange,
    };
  }, [
    normalizeConstellationName,
    toVisibilityChange,
    toSkyParameterChange,
    toResetChange,
    listShownFigures,
    isZodiacWhole,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
