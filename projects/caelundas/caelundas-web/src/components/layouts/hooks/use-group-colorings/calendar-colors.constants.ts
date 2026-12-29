import type { EventColorRule } from "./calendar-colors.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Literal colors by kind; a later rule wins over an earlier one. A path names a value, or an attribute with any of its values.
 */
export const EVENT_COLOR_RULES: readonly EventColorRule[] = [
  { color: "#f43f5e", label: "Major aspects", path: "aspect-type-major" },
  { color: "#f59e0b", label: "Minor aspects", path: "aspect-type-minor" },
  {
    color: "#8b5cf6",
    label: "Specialty aspects",
    path: "aspect-type-specialty",
  },
  {
    color: "#d946ef",
    label: "Declination aspects",
    path: "aspect-type-declination",
  },
  {
    color: "#ec4899",
    label: "Aspect patterns",
    path: "aspect-type-compound",
  },
  {
    color: "#10b981",
    label: "Sign transits",
    path: "event-type-sign",
  },
  { color: "#f97316", label: "Directions", path: "direction" },
  {
    color: "#a8a29e",
    label: "Retrogrades",
    path: "direction-retrograde",
    // A station keeps the color of the directions it turns between.
    without: "temporality-boundary",
  },
  {
    color: "#06b6d4",
    label: "Planetary phases",
    path: "synodic-phase",
  },
  { color: "#dc2626", label: "Eclipses", path: "event-type-eclipse" },
  {
    color: "#eab308",
    label: "Daily solar cycle",
    path: "solar-day",
  },
  {
    color: "#0ea5e9",
    label: "Daily lunar cycle",
    path: "lunar-day",
  },
  {
    color: "#3b82f6",
    label: "Monthly lunar cycle",
    path: "lunar-phase",
  },
  {
    color: "#84cc16",
    label: "Annual solar cycle",
    path: "year-event",
  },
  {
    color: "#a3e635",
    label: "Solar apsides",
    path: "solar-apsides",
  },
  {
    color: "#14b8a6",
    label: "Lunar apsides",
    path: "lunar-apsides",
  },
  { color: "#6366f1", label: "Twilight", path: "twilight" },
];
