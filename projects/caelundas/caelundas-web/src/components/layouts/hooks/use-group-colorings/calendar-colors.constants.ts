import type { EventColorRule } from "./calendar-colors.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Literal colors by kind; a later rule wins over an earlier one.
 */
export const EVENT_COLOR_RULES: readonly EventColorRule[] = [
  { color: "#f43f5e", label: "Major aspects", path: "aspect-rank_major" },
  { color: "#f59e0b", label: "Minor aspects", path: "aspect-rank_minor" },
  {
    color: "#8b5cf6",
    label: "Specialty aspects",
    path: "aspect-rank_specialty",
  },
  {
    color: "#d946ef",
    label: "Declination aspects",
    path: "aspect-rank_declination",
  },
  {
    color: "#ec4899",
    label: "Aspect patterns",
    path: "event-type_compound-aspect",
  },
  { color: "#10b981", label: "Sign transits", path: "event-type_sign-transit" },
  { color: "#f97316", label: "Directions", path: "event-type_direction" },
  { color: "#a8a29e", label: "Retrogrades", path: "direction_retrograde" },
  {
    color: "#06b6d4",
    label: "Planetary phases",
    path: "event-type_synodic-phase",
  },
  { color: "#dc2626", label: "Eclipses", path: "event-type_eclipse" },
  {
    color: "#eab308",
    label: "Daily solar cycle",
    path: "event-type_solar-day",
  },
  {
    color: "#0ea5e9",
    label: "Daily lunar cycle",
    path: "event-type_lunar-day",
  },
  {
    color: "#3b82f6",
    label: "Monthly lunar cycle",
    path: "event-type_lunar-phase",
  },
  {
    color: "#84cc16",
    label: "Annual solar cycle",
    path: "event-type_solar-year",
  },
  { color: "#a3e635", label: "Solar apsides", path: "event-type_solar-apsis" },
  { color: "#14b8a6", label: "Lunar apsides", path: "event-type_lunar-apsis" },
  { color: "#6366f1", label: "Twilight", path: "event-type_twilight" },
];
