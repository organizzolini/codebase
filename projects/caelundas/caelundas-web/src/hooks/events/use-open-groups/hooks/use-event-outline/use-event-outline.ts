import type { UseEventOutlineResult } from "./use-event-outline.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the low-alpha outline of nested cards and pills, so it suits any tint.
 */
export function useEventOutline(): UseEventOutlineResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventOutline };
}

// 🔏 Private Functions

/**
 * The outline of nested cards and pills: the foreground at low alpha, so it suits any tint.
 */
function getEventOutline(): CSSProperties {
  return {
    // The theme tokens hold bare HSL components, so each is wrapped in hsl() or the whole value is invalid and the border falls back to the text color.
    borderColor: "color-mix(in oklab, hsl(var(--foreground)) 22%, transparent)",
  };
}
