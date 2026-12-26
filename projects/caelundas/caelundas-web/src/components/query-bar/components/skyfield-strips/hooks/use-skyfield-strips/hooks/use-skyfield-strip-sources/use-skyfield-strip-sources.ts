import { useMemo, useSyncExternalStore } from "react";

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldFraming } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing";
import { useSkyfieldTargetLinks } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import type { UseSkyfieldStripSourcesResult } from "./use-skyfield-strip-sources.types";

// 🧩 Hook

/**
 * Reads what the sky has loaded, where playback is, and how targets are named.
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
  const { formatSkyfieldTarget, nameSkyfieldTarget } = useSkyfieldTargetLinks();
  const { listTargetBodySlugs } = useSkyfieldFraming();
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
  const tools = useMemo(
    () => ({
      formatSkyfieldTarget,
      listTargetBodySlugs,
      nameSkyfieldTarget,
    }),
    [formatSkyfieldTarget, listTargetBodySlugs, nameSkyfieldTarget],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { almanac, loaded, playback, tools };
}
