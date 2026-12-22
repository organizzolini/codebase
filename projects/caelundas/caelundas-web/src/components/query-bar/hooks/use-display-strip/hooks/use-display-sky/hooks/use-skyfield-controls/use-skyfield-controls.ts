import { useConstellationName } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-constellation-name/use-constellation-name";

import { RESET_SKY_KEYS, SKY_DEFAULTS } from "./skyfield-controls.constants";

import type { ConstellationListing } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type {
  SkyParameterKey,
  SkySearchChange,
} from "./skyfield-controls.types";
import type { UseSkyfieldControlsResult } from "./use-skyfield-controls.types";

// 🧩 Hook

/**
 * Gives what the Sky's controls write to the link: figures, ecliptic, visibility, settings and their reset.
 */
export function useSkyfieldControls(): UseSkyfieldControlsResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();

  // 🏗 Setup

  // 💪 Handlers
  const listShown = (
    words: readonly string[],
    listing: readonly ConstellationListing[],
  ): Set<string> =>
    listShownFigures(words, listing, normalizeConstellationName);
  const toggle = (
    words: readonly string[],
    listing: readonly ConstellationListing[],
    name: string,
  ): string[] =>
    toggleFigure({ listing, name, words }, normalizeConstellationName);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    listShownFigures: listShown,
    roundToStep,
    toBoundariesChange,
    toConstellationsChange,
    toEclipticChange,
    toggleFigure: toggle,
    toLinesChange,
    toResetChange,
    toSkyParameterChange,
    toVisibilityChange,
  };
}

// 🔏 Private Functions

/**
 * Whether a value is its key's default, a color in any case.
 */
function isDefault(key: SkyParameterKey, value: number | string): boolean {
  const fallback = SKY_DEFAULTS[key];

  return typeof value === "string" && typeof fallback === "string"
    ? value.toLowerCase() === fallback.toLowerCase()
    : value === fallback;
}

/**
 * Whether every figure of the zodiac is among those shown.
 */
function isZodiacWhole(
  shown: ReadonlySet<string>,
  listing: readonly ConstellationListing[],
): boolean {
  const zodiac = listing.filter((constellation) => constellation.zodiac);

  return (
    zodiac.length > 0 &&
    zodiac.every((constellation) => shown.has(constellation.name))
  );
}

/**
 * The names of the constellations a choice of figures draws.
 */
function listShownFigures(
  words: readonly string[],
  listing: readonly ConstellationListing[],
  normalizeConstellationName: (name: string) => string,
): Set<string> {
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
}

/**
 * Each shown figure's name, leaving out the zodiac's when they are named as a whole.
 */
function nameEach(
  figures: Readonly<{
    listing: readonly ConstellationListing[];
    shown: ReadonlySet<string>;
  }>,
  skipZodiac: boolean,
  normalizeConstellationName: (name: string) => string,
): string[] {
  const { listing, shown } = figures;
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
}

/**
 * Rounds a slider's value to the decimals of its step, so `0.1 * 3` writes
 * `0.3` to the link.
 */
function roundToStep(value: number, step: number): number {
  const decimals = String(step).split(".")[1]?.length ?? 0;

  return Number(value.toFixed(decimals));
}

/**
 * The change that draws the constellation boundaries, with `skyfield.boundaries=true`, or removes the key to hide them, its default.
 */
function toBoundariesChange(visible: boolean): SkySearchChange {
  return { "skyfield.boundaries": visible ? true : undefined };
}

/**
 * The change that writes a choice of figures: removed for `all`, the
 * default, `none` for no figure, and the words joined otherwise.
 */
function toConstellationsChange(words: readonly string[]): SkySearchChange {
  if (words.length === 1 && words[0] === "all") {
    return { "skyfield.constellations": undefined };
  }

  return {
    "skyfield.constellations": words.length === 0 ? "none" : words.join(","),
  };
}

/**
 * The change that hides the ecliptic, with `skyfield.ecliptic=false`, or removes
 * the key to draw it, its default.
 */
function toEclipticChange(visible: boolean): SkySearchChange {
  return { "skyfield.ecliptic": visible ? undefined : false };
}

/** Shows or hides one constellation's figure among those chosen, renaming the choice tersely: `all`, the zodiac plus others, or each name. */
function toggleFigure(
  choice: Readonly<{
    listing: readonly ConstellationListing[];
    name: string;
    words: readonly string[];
  }>,
  normalizeConstellationName: (name: string) => string,
): string[] {
  const { listing, name, words } = choice;
  const shown = listShownFigures(words, listing, normalizeConstellationName);

  if (shown.has(name)) {
    shown.delete(name);
  } else {
    shown.add(name);
  }

  if (listing.length > 0 && shown.size === listing.length) {
    return ["all"];
  }

  const zodiacWhole = isZodiacWhole(shown, listing);
  const named = nameEach(
    { listing, shown },
    zodiacWhole,
    normalizeConstellationName,
  );

  return zodiacWhole ? ["zodiac", ...named] : named;
}

/**
 * The change that hides the constellation lines, with `skyfield.lines=false`, or removes the key to draw them, its default.
 */
function toLinesChange(visible: boolean): SkySearchChange {
  return { "skyfield.lines": visible ? undefined : false };
}

/**
 * The change the Default button makes: every key the menu sets, removed.
 */
function toResetChange(): SkySearchChange {
  return Object.fromEntries(RESET_SKY_KEYS.map((key) => [key, undefined]));
}

/**
 * The change that writes one setting, or removes it when it is set back to
 * its default, so a link names only what differs.
 */
function toSkyParameterChange(
  key: SkyParameterKey,
  value: number | string,
): SkySearchChange {
  return { [key]: isDefault(key, value) ? undefined : value };
}

/**
 * The change that shows the sky, by removing `skyfield`, or hides it with
 * `skyfield=off`.
 */
function toVisibilityChange(visible: boolean): SkySearchChange {
  return { skyfield: visible ? undefined : "off" };
}
