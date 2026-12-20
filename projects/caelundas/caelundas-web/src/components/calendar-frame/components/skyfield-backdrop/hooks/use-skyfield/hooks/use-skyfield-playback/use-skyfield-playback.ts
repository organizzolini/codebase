import { useEffect, useRef as useReference, useSyncExternalStore } from "react";

import {
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "./skyfield-playback.utilities";

import type { SkyfieldRequestState } from "../../use-skyfield.types";
import type { UseSkyfieldPlaybackResult } from "./use-skyfield-playback.types";

// 🧩 Hook

/**
 * Subscribes to the shared Skyfield playback clock and manages the mount-scoped request queue state.
 */
export function useSkyfieldPlayback(): UseSkyfieldPlaybackResult {
  // 🪝 Hooks
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const requestState = useReference<SkyfieldRequestState>({
    baseKey: "",
    fetchedTimes: new Set<number>(),
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
    warned: new Set<string>(),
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

  // 🎁 Result
  return { playback, requestState };
}
