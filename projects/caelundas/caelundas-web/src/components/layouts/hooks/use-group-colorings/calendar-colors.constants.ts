import type { EventColorRule } from "./calendar-colors.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Literal colors by kind; a later rule wins over an earlier one.
 */
export const EVENT_COLOR_RULES: readonly EventColorRule[] = [
  { color: "#f43f5e", label: "Major aspects", path: "aspect-rank-major" },
  { color: "#f59e0b", label: "Minor aspects", path: "aspect-rank-minor" },
  {
    color: "#8b5cf6",
    label: "Specialty aspects",
    path: "aspect-rank-specialty",
  },
  {
    color: "#d946ef",
    label: "Declination aspects",
    path: "aspect-rank-declination",
  },
  {
    color: "#ec4899",
    label: "Aspect patterns",
    path: "event-subtype-compound-aspect",
  },
  {
    color: "#10b981",
    label: "Sign transits",
    path: "event-subtype-sign-transit",
  },
  { color: "#f97316", label: "Directions", path: "event-subtype-direction" },
  { color: "#a8a29e", label: "Retrogrades", path: "direction-retrograde" },
  {
    color: "#06b6d4",
    label: "Planetary phases",
    path: "event-subtype-synodic-phase",
  },
  { color: "#dc2626", label: "Eclipses", path: "event-subtype-eclipse" },
  {
    color: "#eab308",
    label: "Daily solar cycle",
    path: "event-subtype-solar-day",
  },
  {
    color: "#0ea5e9",
    label: "Daily lunar cycle",
    path: "event-subtype-lunar-day",
  },
  {
    color: "#3b82f6",
    label: "Monthly lunar cycle",
    path: "event-subtype-lunar-phase",
  },
  {
    color: "#84cc16",
    label: "Annual solar cycle",
    path: "event-subtype-solar-year",
  },
  {
    color: "#a3e635",
    label: "Solar apsides",
    path: "event-subtype-solar-apsis",
  },
  {
    color: "#14b8a6",
    label: "Lunar apsides",
    path: "event-subtype-lunar-apsis",
  },
  { color: "#6366f1", label: "Twilight", path: "event-subtype-twilight" },
];
