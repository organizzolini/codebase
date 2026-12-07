import type { UseConstellationNameResult } from "./use-constellation-name.types";

// 🧩 Hook

/**
 * Gives how a constellation's name is written in a link, so `Ursa Major` is `ursa_major`.
 */
export function useConstellationName(): UseConstellationNameResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { normalizeConstellationName };
}

// 🔏 Private Functions

/**
 * A constellation's name as a link writes it: lower case, with spaces and
 * hyphens as underscores, so `Ursa Major` is `ursa_major`.
 */
function normalizeConstellationName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replaceAll(/[\s-]+/gu, "_");
}
