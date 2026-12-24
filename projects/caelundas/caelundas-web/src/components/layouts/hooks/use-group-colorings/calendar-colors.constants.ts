import type { EventColorRule } from "./calendar-colors.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Literal colors by kind; the most specific rule wins.
 */
export const EVENT_COLOR_RULES: readonly EventColorRule[] = [
  {
    color: "#f43f5e",
    label: "Major aspects",
    path: "aspect_simple_major",
  },
  {
    color: "#f59e0b",
    label: "Minor aspects",
    path: "aspect_simple_minor",
  },
  {
    color: "#8b5cf6",
    label: "Specialty aspects",
    path: "aspect_simple_specialty",
  },
  {
    color: "#d946ef",
    label: "Declination aspects",
    path: "aspect_simple_declination",
  },
  {
    color: "#ec4899",
    label: "Aspect patterns",
    path: "aspect_compound",
  },
  { color: "#10b981", label: "Sign transits", path: "sign_transit" },
  { color: "#f97316", label: "Directions", path: "planetary_direction" },
  {
    color: "#a8a29e",
    label: "Retrogrades",
    path: "planetary_direction_retrograde",
  },
  {
    color: "#06b6d4",
    label: "Planetary phases",
    path: "planetary_synodic",
  },
  { color: "#dc2626", label: "Eclipses", path: "eclipse" },
  {
    color: "#eab308",
    label: "Daily solar cycle",
    path: "daily_solar",
  },
  {
    color: "#0ea5e9",
    label: "Daily lunar cycle",
    path: "daily_lunar",
  },
  {
    color: "#3b82f6",
    label: "Monthly lunar cycle",
    path: "lunar_phase",
  },
  {
    color: "#84cc16",
    label: "Annual solar cycle",
    path: "yearly",
  },
  {
    color: "#14b8a6",
    label: "Lunar apsides",
    path: "lunar_apsides",
  },
  { color: "#6366f1", label: "Twilight", path: "daily_twilight" },
];
