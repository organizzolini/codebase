import { useMemo, useSyncExternalStore } from "react";

import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { DEFAULT_OBSERVER } from "../../skyfield.constants";
import { useSkyfieldAlmanac } from "../use-skyfield-almanac/use-skyfield-almanac";

import { useSkyfieldOverlays } from "./hooks/use-skyfield-overlays/use-skyfield-overlays";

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
  const { currentTimeMs, hasSky, hidden, options } = parameters;

  // 🪝 Hooks
  const { getEmptySkyfieldEvents, getSkyfieldEvents, subscribeSkyfieldEvents } =
    useSkyfieldStore();
  const { bodySlugs, events, isUnread } = useSkyfieldOverlays(options);
  const { scanSkyfieldCalendarEvents } = useSkyfieldAlmanac();
  const calendarEvents = useSyncExternalStore(
    subscribeSkyfieldEvents,
    getSkyfieldEvents,
    getEmptySkyfieldEvents,
  );

  // 🏗 Setup
  const { almanac, baseInput } = useMemo(() => {
    if (hidden) {
      return { almanac: undefined, baseInput: undefined };
    }

    const { filter, focusBodySlugs, interactive, skyDate } = options;
    // Playback is the Skyfield layout's alone.
    const nextAlmanac = interactive
      ? scanSkyfieldCalendarEvents(
          calendarEvents,
          resolveSkyfieldTimeMs(skyDate, currentTimeMs),
          { filter, focusBodySlugs },
        )
      : scanSkyfieldCalendarEvents(events, resolveSkyfieldTimeMs(skyDate), {
          filter,
          focusBodySlugs: bodySlugs,
        });

    // The last sky stays until the bodies are read, so the view never swings to the Sun between two.
    if (hasSky && isUnread && nextAlmanac.bodies.length === 0) {
      return { almanac: undefined, baseInput: undefined };
    }

    return {
      almanac: nextAlmanac,
      baseInput: toSkyfieldInput(options, nextAlmanac),
    };
  }, [
    bodySlugs,
    calendarEvents,
    currentTimeMs,
    events,
    hasSky,
    hidden,
    isUnread,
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
  playbackTimeMs?: number,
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
  almanac: Readonly<SkyfieldAlmanacSnapshot>,
): SkyfieldInput {
  return {
    bodies: almanac.bodies.length === 0 ? ["none"] : [...almanac.bodies],
    constellations:
      options.constellations.length === 0
        ? ["none"]
        : [...options.constellations],
    faintestMagnitude: options.faintestMagnitude,
    longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
    showStars: options.stars,
    signPie: options.signPie,
    signs: almanac.signs.length === 0 ? ["none"] : [...almanac.signs],
    ...(almanac.wheel.length > 0 && { wheel: [...almanac.wheel] }),
    ...(options.skyDate !== undefined && {
      time: `${options.skyDate}T00:00:00.000Z`,
    }),
  };
}
