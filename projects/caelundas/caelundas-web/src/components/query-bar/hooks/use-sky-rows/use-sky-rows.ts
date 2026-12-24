import { useDisplaySky } from "./hooks/use-display-sky/use-display-sky";
import { useSkyfieldDisplay } from "./hooks/use-skyfield-display/use-skyfield-display";

import type {
  UseSkyRowsProperties,
  UseSkyRowsResult,
} from "./use-sky-rows.types";

// 🧩 Hook

/**
 * Gives the Display strip's sky rows: on the skyfield all of them, elsewhere one Skyfield branch.
 */
export function useSkyRows(
  properties: Readonly<UseSkyRowsProperties>,
): UseSkyRowsResult {
  const isSkyfield = properties.layout === "skyfield";

  // 🪝 Hooks
  const sky = useDisplaySky();
  const skyfield = useSkyfieldDisplay({ enabled: isSkyfield, sky });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  if (isSkyfield) return skyfield;

  return {
    items: [sky.item],
    onPick: (slugs) => {
      for (const slug of slugs.slice(0, 1)) {
        sky.onPick(slug);
      }
    },
    picked: sky.value,
  };
}
