import { useDisplaySky } from "./hooks/use-display-sky/use-display-sky";
import { useSkyfieldDisplay } from "./hooks/use-skyfield-display/use-skyfield-display";

import type {
  UseSkyRowsProperties,
  UseSkyRowsResult,
} from "./use-sky-rows.types";

// 🧩 Hook

/**
 * Gives the Settings strip's Skyfield section, with the backdrop's own rows where the sky is behind a layout.
 */
export function useSkyRows(
  properties: Readonly<UseSkyRowsProperties>,
): UseSkyRowsResult {
  // 🪝 Hooks
  const sky = useDisplaySky();
  const { items, onPick, picked } = useSkyfieldDisplay({
    isBackdrop: properties.layout !== "skyfield",
    sky,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { items, onPick, picked };
}
