import { useEffect, useMemo, useReducer, useSyncExternalStore } from "react";

import { useSkyfieldPlayback } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";

import { useSkyfieldLink } from "./hooks/use-skyfield-link/use-skyfield-link";
import { useSkyfieldQueue } from "./hooks/use-skyfield-queue/use-skyfield-queue";
import { useSkyfieldRequestInput } from "./hooks/use-skyfield-request-input/use-skyfield-request-input";
import { useSkyfieldRequests } from "./hooks/use-skyfield-requests/use-skyfield-requests";
import { DEFAULT_OBSERVER } from "./skyfield.constants";

import type { UseSkyfieldGeometryResult } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type {
  SkyfieldCommitted,
  UseSkyfieldResult,
} from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the sky behind the page, keeping the last one, in either layout, until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  const { options } = useSkyfieldLink();
  const { computeSiderealDegrees, computeSunAscensionDegrees } =
    useSkyfieldGeometry();
  const {
    getEmptySkyfieldPlayback,
    getSkyfieldPlayback,
    subscribeSkyfieldPlayback,
  } = useSkyfieldPlayback();
  const { keepSkyfield } = useSkyfieldQueue();
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const [lastSky, commitSky] = useReducer(keepSkyfield, null);
  const { interactive, off, skyDate } = options;
  const hidden = !interactive && off;
  const { almanac, baseInput, resolveSkyfieldTimeMs } = useSkyfieldRequestInput(
    {
      currentTimeMs: playback.currentTimeMs,
      hasSky: lastSky !== null,
      hidden,
      options,
    },
  );

  // 🏗 Setup
  // Not from the options whole, so a new color or zoom keeps the sky as it is.
  const sky = useMemo(
    () =>
      hidden || lastSky === null
        ? undefined
        : fitSkyfield(lastSky, {
            computeSiderealDegrees,
            computeSunAscensionDegrees,
            interactive,
            timeMs: resolveSkyfieldTimeMs(
              skyDate,
              interactive ? playback.currentTimeMs : undefined,
            ),
          }),
    [
      computeSiderealDegrees,
      computeSunAscensionDegrees,
      hidden,
      interactive,
      lastSky,
      playback.currentTimeMs,
      resolveSkyfieldTimeMs,
      skyDate,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // Kept as the Skyfield layout draws it, so its angle holds until its own sky arrives.
  useEffect(() => {
    if (sky?.interactive === true && sky !== lastSky) {
      commitSky(sky);
    }
  }, [commitSky, lastSky, sky]);

  useSkyfieldRequests({
    almanac,
    baseInput,
    commitSky,
    interactive,
    playback,
  });

  // 🎁 Result
  return { options, sky };
}

// 🔏 Private Functions

/** The last sky at the open layout's angle, the backdrop's opening on the Sun or, without it, the first body. */
function fitSkyfield(
  lastSky: SkyfieldCommitted,
  {
    computeSiderealDegrees,
    computeSunAscensionDegrees,
    interactive,
    timeMs,
  }: Readonly<
    Pick<
      UseSkyfieldGeometryResult,
      "computeSiderealDegrees" | "computeSunAscensionDegrees"
    > & {
      interactive: boolean;
      timeMs: number;
    }
  >,
): SkyfieldCommitted {
  if (interactive && lastSky.interactive) {
    return lastSky;
  }

  const { bodies, sky } = lastSky;
  const isSunPlotted =
    bodies.length === 0 || bodies.some(({ slug }) => slug === "sun");
  const ascensionDegrees = isSunPlotted
    ? computeSunAscensionDegrees(timeMs)
    : Number(bodies[0]?.rightAscensionHours) * 15;

  return {
    bodies,
    interactive,
    sky: {
      ...sky,
      // The backdrop's middle is due south of its pole, half a turn from hour 0; the camera adds its longitude.
      localSiderealDegrees: interactive
        ? computeSiderealDegrees(timeMs, DEFAULT_OBSERVER.longitudeDegrees)
        : ascensionDegrees - 180,
    },
  };
}
