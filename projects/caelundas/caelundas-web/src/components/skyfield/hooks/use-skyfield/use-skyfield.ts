import { useEffect, useMemo, useReducer, useSyncExternalStore } from "react";

import { useSkyfieldPlayback } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";

import { useSkyfieldLink } from "./hooks/use-skyfield-link/use-skyfield-link";
import { useSkyfieldQueue } from "./hooks/use-skyfield-queue/use-skyfield-queue";
import { useSkyfieldRequestInput } from "./hooks/use-skyfield-request-input/use-skyfield-request-input";
import { useSkyfieldRequests } from "./hooks/use-skyfield-requests/use-skyfield-requests";

import type { UseSkyfieldGeometryResult } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { UseSkyfieldQueueResult } from "./hooks/use-skyfield-queue/use-skyfield-queue.types";
import type { UseSkyfieldRequestInputResult } from "./hooks/use-skyfield-request-input/use-skyfield-request-input.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
  UseSkyfieldResult,
} from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the sky behind the page, keeping the last one, in either layout, until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  const { options } = useSkyfieldLink();
  const { computeSiderealDegrees } = useSkyfieldGeometry();
  const {
    getEmptySkyfieldPlayback,
    getSkyfieldPlayback,
    subscribeSkyfieldPlayback,
  } = useSkyfieldPlayback();
  const { carrySkyfield, keepSkyfield } = useSkyfieldQueue();
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const [lastSky, commitSky] = useReducer(keepSkyfield, null);
  // Only a polar map has a pole to raise by the latitude.
  const flat =
    options.latitudeDegrees === 0 &&
    SKYFIELD_PROJECTION_FAMILIES[options.projection] === "polar";
  const hidden = !options.interactive && (options.off || flat);
  const { almanac, baseInput, resolveSkyfieldTimeMs } = useSkyfieldRequestInput(
    { currentTimeMs: playback.currentTimeMs, hidden, options },
  );

  // 🏗 Setup
  const sky = useMemo(
    () =>
      hidden || lastSky === null
        ? undefined
        : fitSkyfield(lastSky, options, {
            carrySkyfield,
            computeSiderealDegrees,
            playbackTimeMs: playback.currentTimeMs,
            resolveSkyfieldTimeMs,
          }),
    [
      carrySkyfield,
      computeSiderealDegrees,
      hidden,
      lastSky,
      options,
      playback.currentTimeMs,
      resolveSkyfieldTimeMs,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // Kept as the Skyfield layout draws it, so leaving early turns it to now again.
  useEffect(() => {
    if (sky?.interactive === true && sky !== lastSky) {
      commitSky(sky);
    }
  }, [commitSky, lastSky, sky]);

  useSkyfieldRequests({
    almanac,
    baseInput,
    commitSky,
    interactive: options.interactive,
    playback,
  });

  // 🎁 Result
  return { options, sky };
}

// 🔏 Private Functions

/** The last sky as the open layout draws it: its own as it is, the other's carried over at the angle of now. */
function fitSkyfield(
  lastSky: SkyfieldCommitted,
  options: Readonly<SkyfieldOptions>,
  {
    carrySkyfield,
    computeSiderealDegrees,
    playbackTimeMs,
    resolveSkyfieldTimeMs,
  }: Readonly<
    Pick<UseSkyfieldGeometryResult, "computeSiderealDegrees"> &
      Pick<UseSkyfieldQueueResult, "carrySkyfield"> &
      Pick<UseSkyfieldRequestInputResult, "resolveSkyfieldTimeMs"> & {
        playbackTimeMs: number;
      }
  >,
): SkyfieldCommitted {
  if (lastSky.interactive === options.interactive) {
    return lastSky;
  }

  const timeMs = resolveSkyfieldTimeMs(
    options.skyDate,
    options.interactive ? playbackTimeMs : undefined,
  );

  return carrySkyfield(
    lastSky,
    computeSiderealDegrees(timeMs, options.longitudeDegrees),
  );
}
