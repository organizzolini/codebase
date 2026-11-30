import type { CSSProperties } from "react";

// 🌎 Public Functions

/**
 * The outline of an event's pill: its color, mixed with the border so it stays visible; the plain border without one.
 */
export function getEventOutline(
  color: null | string,
): CSSProperties | undefined {
  if (color === null) {
    return undefined;
  }

  return {
    borderColor: `color-mix(in oklab, ${color} 55%, hsl(var(--border)))`,
  };
}
