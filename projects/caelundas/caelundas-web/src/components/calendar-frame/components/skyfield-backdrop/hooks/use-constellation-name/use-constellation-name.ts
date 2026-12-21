import { normalizeSlug } from "../use-skyfield-overrides/skyfield-geometry.utilities";

import type { UseConstellationNameResult } from "./use-constellation-name.types";

// 🧩 Hook

/**
 * Gives how a constellation's name is written in a link, so `Boötes` is `bootes` and `Ursa Major` is `ursa_major`.
 */
export function useConstellationName(): UseConstellationNameResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { normalizeConstellationName: normalizeSlug };
}
