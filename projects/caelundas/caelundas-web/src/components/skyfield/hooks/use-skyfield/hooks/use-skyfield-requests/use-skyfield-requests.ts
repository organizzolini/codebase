import { useEffect, useRef as useReference } from "react";

import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldQueue } from "../use-skyfield-queue/use-skyfield-queue";

import type { SkyfieldRequestState } from "../../use-skyfield.types";
import type {
  SkyfieldRequestsParameters,
  UseSkyfieldRequestsResult,
} from "./use-skyfield-requests.types";

// 🧩 Hook

/**
 * Publishes the overlays and fetches the drawn sky plus its lookahead keyframes.
 */
export function useSkyfieldRequests(
  parameters: Readonly<SkyfieldRequestsParameters>,
): UseSkyfieldRequestsResult {
  const { almanac, baseInput, commitSky, interactive, playback } = parameters;

  // 🪝 Hooks
  const { publishSkyfieldAlmanac } = useSkyfieldStore();
  const {
    drainSkyfieldQueue,
    enqueueLookaheadKeyframes,
    enqueuePrimarySkyfieldRequest,
  } = useSkyfieldQueue();
  const requestState = useReference<SkyfieldRequestState>({
    baseKey: "",
    generation: 0,
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const state = requestState.current;

    state.mounted = true;

    return () => {
      state.mounted = false;
      state.queue = [];
    };
  }, []);

  // Publish active almanac overlays and fetch the drawn sky plus lookahead keyframes.
  useEffect(() => {
    if (almanac !== undefined) {
      publishSkyfieldAlmanac(almanac);
    }

    if (baseInput !== undefined) {
      enqueuePrimarySkyfieldRequest(requestState.current, {
        baseInput,
        includeDetails: interactive,
        playback,
      });

      if (interactive && playback.playing && playback.rangeStartMs > 0) {
        enqueueLookaheadKeyframes(requestState.current, baseInput, playback);
      }

      void drainSkyfieldQueue(requestState.current, commitSky);
    }
  }, [
    almanac,
    baseInput,
    commitSky,
    drainSkyfieldQueue,
    enqueueLookaheadKeyframes,
    enqueuePrimarySkyfieldRequest,
    interactive,
    playback,
    publishSkyfieldAlmanac,
  ]);

  // 🎁 Result
  return {};
}
