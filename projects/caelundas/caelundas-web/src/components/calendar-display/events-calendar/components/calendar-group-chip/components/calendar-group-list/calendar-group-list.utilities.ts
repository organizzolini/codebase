import type { CSSProperties } from "react";

// 🌎 Public Functions

/**
 * The outline of every nested card and pill: the page's foreground at a low alpha, so the starfield shows through it and it reads the same on light and dark, whatever the card's own tint.
 */
export function getEventOutline(): CSSProperties {
  return {
    borderColor: "color-mix(in oklab, var(--foreground) 22%, transparent)",
  };
}
