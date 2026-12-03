import type { CSSProperties } from "react";

// 🌎 Public Functions

/**
 * The outline of nested cards and pills: the foreground at low alpha, so it suits any tint.
 */
export function getEventOutline(): CSSProperties {
  return {
    // The theme tokens hold bare HSL components, so each is wrapped in hsl() or the whole value is invalid and the border falls back to the text color.
    borderColor: "color-mix(in oklab, hsl(var(--foreground)) 22%, transparent)",
  };
}

// 🔏 Private Functions
