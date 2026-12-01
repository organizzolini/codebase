import type { CSSProperties } from "react";

// 🌎 Public Functions

/**
 * The outline of every nested card and pill: the page's foreground at a low alpha, so the starfield shows through it and it reads the same on light and dark, whatever the card's own tint.
 */
export function getEventOutline(): CSSProperties {
  return {
    // The theme tokens hold bare HSL components, so each is wrapped in hsl() or the whole value is invalid and the border falls back to the text color.
    borderColor: "color-mix(in oklab, hsl(var(--foreground)) 22%, transparent)",
  };
}
