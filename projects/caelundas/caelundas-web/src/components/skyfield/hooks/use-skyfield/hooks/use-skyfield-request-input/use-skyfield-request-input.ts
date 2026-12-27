import { useMemo, useSyncExternalStore } from "react";

import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldAlmanac } from "../use-skyfield-almanac/use-skyfield-almanac";

import type { SkyfieldInput } from "../../../../../../graphql/generated/operations";
import type { SkyfieldAlmanacSnapshot } from "../../skyfield.types";
import type { SkyfieldOptions } from "../../use-skyfield.types";
import type {
  SkyfieldRequestInputParameters,
  UseSkyfieldRequestInputResult,
} from "./use-skyfield-request-input.types";

// 🧩 Hook

/**
 * What to ask the API for, and the overlays the loaded events give it.
 */
export function useSkyfieldRequestInput(
  parameters: Readonly<SkyfieldRequestInputParameters>,
): UseSkyfieldRequestInputResult {
  const { currentTimeMs, hidden, options } = parameters;

  // 🪝 Hooks
  const { getEmptySkyfieldEvents, getSkyfieldEvents, subscribeSkyfieldEvents } =
    useSkyfieldStore();
  const { scanSkyfieldCalendarEvents } = useSkyfieldAlmanac();
  const calendarEvents = useSyncExternalStore(
    subscribeSkyfieldEvents,
    getSkyfieldEvents,
    getEmptySkyfieldEvents,
  );

  // 🏗 Setup
  const { almanac, baseInput } = useMemo(() => {
    const nextAlmanac = options.interactive
      ? scanSkyfieldCalendarEvents(
          calendarEvents,
          resolveSkyfieldTimeMs(options.skyDate, currentTimeMs),
          { filter: options.filter, focusBodySlugs: options.focusBodySlugs },
        )
      : undefined;

    return {
      almanac: nextAlmanac,
      baseInput: hidden ? undefined : toSkyfieldInput(options, nextAlmanac),
    };
  }, [
    calendarEvents,
    currentTimeMs,
    hidden,
    options,
    scanSkyfieldCalendarEvents,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { almanac, baseInput, resolveSkyfieldTimeMs };
}

// 🔏 Private Functions

/** Resolves the active timestamp in milliseconds for scanning loaded `calendarEvents`. */
function resolveSkyfieldTimeMs(
  skyDate: string | undefined,
  playbackTimeMs: number | undefined,
): number {
  if (playbackTimeMs !== undefined && playbackTimeMs > 0) {
    return playbackTimeMs;
  }

  return skyDate === undefined
    ? Date.now()
    : Date.parse(`${skyDate}T00:00:00.000Z`);
}

/** The part of the options the API answers; the rest only changes the drawing. */
function toSkyfieldInput(
  options: Readonly<SkyfieldOptions>,
  almanac: Readonly<SkyfieldAlmanacSnapshot> | undefined,
): SkyfieldInput {
  return {
    constellations:
      options.constellations.length === 0
        ? ["none"]
        : [...options.constellations],
    faintestMagnitude: options.faintestMagnitude,
    longitudeDegrees: options.longitudeDegrees,
    showStars: options.stars,
    ...(almanac && {
      bodies: almanac.bodies.length === 0 ? ["none"] : [...almanac.bodies],
      signPie: options.signPie,
      signs: almanac.signs.length === 0 ? ["none"] : [...almanac.signs],
      ...(almanac.wheel.length > 0 && { wheel: [...almanac.wheel] }),
    }),
    ...(options.skyDate !== undefined && {
      time: `${options.skyDate}T00:00:00.000Z`,
    }),
  };
}
