import { useMemo } from "react";

import {
  RESET_SKY_KEYS,
  SKY_DEFAULTS,
} from "../../night-sky-controls.constants";

import type { ConstellationListing } from "../../../../night-sky.types";
import type {
  SkyParameterKey,
  SkySearchChange,
} from "../../night-sky-controls.types";
import type {
  UseZodiacWholeDependencies,
  UseZodiacWholeResult,
} from "./use-zodiac-whole.types";

// 🧩 Hook

/**
 * Holds toVisibilityChange, isDefault, toSkyParameterChange, toResetChange, listShownFigures, isZodiacWhole.
 */
export function useZodiacWhole(
  dependencies: Readonly<UseZodiacWholeDependencies>,
): UseZodiacWholeResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The change that shows the sky or hides it. */
    const toVisibilityChange = (visible: boolean): SkySearchChange => {
      return { skyfield: visible ? undefined : "off" };
    };
    /**
     * Whether a value is its key's default, a color in any case.
     */
    const isDefault = (
      key: SkyParameterKey,
      value: number | string,
    ): boolean => {
      const fallback = SKY_DEFAULTS[key];

      return typeof value === "string" && typeof fallback === "string"
        ? value.toLowerCase() === fallback.toLowerCase()
        : value === fallback;
    };
    /** The change that writes one setting, or removes it at its default. */
    const toSkyParameterChange = (
      key: SkyParameterKey,
      value: number | string,
    ): SkySearchChange => {
      return { [key]: isDefault(key, value) ? undefined : value };
    };
    /**
     * The change the Default button makes: every key the menu sets, removed.
     */
    const toResetChange = (): SkySearchChange => {
      return Object.fromEntries(RESET_SKY_KEYS.map((key) => [key, undefined]));
    };
    /**
     * The names of the constellations a choice of figures draws.
     */
    const listShownFigures = (
      words: readonly string[],
      listing: readonly ConstellationListing[],
    ): Set<string> => {
      const shown = new Set<string>();

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const { name, zodiac } of listing) {
        if (
          words.includes("all") ||
          (zodiac && words.includes("zodiac")) ||
          words.includes(normalizeConstellationName(name))
        ) {
          shown.add(name);
        }
      }

      return shown;
    };
    /**
     * Whether every figure of the zodiac is among those shown.
     */
    const isZodiacWhole = (
      shown: ReadonlySet<string>,
      listing: readonly ConstellationListing[],
    ): boolean => {
      const zodiac = listing.filter((constellation) => constellation.zodiac);

      return (
        zodiac.length > 0 &&
        zodiac.every((constellation) => shown.has(constellation.name))
      );
    };

    return {
      isZodiacWhole,
      listShownFigures,
      toResetChange,
      toSkyParameterChange,
      toVisibilityChange,
    };
  }, [normalizeConstellationName]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
