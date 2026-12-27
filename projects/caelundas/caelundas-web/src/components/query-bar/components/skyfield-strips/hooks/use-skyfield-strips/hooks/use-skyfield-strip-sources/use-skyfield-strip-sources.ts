import { useSyncExternalStore } from "react";

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import type { UseSkyfieldStripSourcesResult } from "./use-skyfield-strip-sources.types";

// 🧩 Hook

/**
 * Reads what the sky has loaded and where playback is.
 */
export function useSkyfieldStripSources(): UseSkyfieldStripSourcesResult {
  // 🪝 Hooks
  const {
    getEmptySkyfieldDetails,
    getSkyfieldAlmanac,
    getSkyfieldDetails,
    subscribeSkyfieldAlmanac,
    subscribeSkyfieldDetails,
  } = useSkyfieldStore();
  const loaded = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    () => EMPTY_SKYFIELD_ALMANAC,
  );
  const {
    getEmptySkyfieldPlayback,
    getSkyfieldPlayback,
    subscribeSkyfieldPlayback,
  } = useSkyfieldPlayback();
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { almanac, loaded, playback };
}
