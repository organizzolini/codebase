import { z } from "zod";

import { REPEATS, REPEATS_PREFIX } from "../../meanders-page.constants";

import type { UseRepeatsResult } from "./use-repeats.types";

// 🧩 Hook

/**
 * Reads and writes the repeats a link's display names.
 */
export function useRepeats(): UseRepeatsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readRepeats, toDisplay };
}

// 🔏 Private Functions

/** The repeats a link's display names, or the default. */
function readRepeats(display: readonly string[]): number {
  const written = display.find((entry) => entry.startsWith(REPEATS_PREFIX));

  return z.coerce
    .number()
    .int()
    .min(REPEATS.minimum)
    .max(REPEATS.maximum)
    .catch(REPEATS.value)
    .parse(written?.slice(REPEATS_PREFIX.length));
}

/** A link's display at some repeats, the default left out. */
function toDisplay(display: readonly string[], repeats: number): string[] {
  const others = display.filter((entry) => !entry.startsWith(REPEATS_PREFIX));

  return repeats === REPEATS.value
    ? others
    : [...others, `${REPEATS_PREFIX}${String(repeats)}`];
}
