import type { DailyCyclePoint, MoonSpan } from "./daily-cycles.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Minutes between search probes, inside the time the Moon stays up. */
export const MOON_SEARCH_STEP_MINUTES = 30;

/** The points of each body's day, in the order they are reported. */
export const DAILY_CYCLE_POINTS: readonly DailyCyclePoint[] = [
  { body: "sun", kind: "rise", name: "Sunrise", symbol: "☀️🔼" },
  { body: "sun", kind: "zenith", name: "Solar Zenith", symbol: "☀️⏫" },
  { body: "sun", kind: "set", name: "Sunset", symbol: "☀️🔽" },
  { body: "sun", kind: "nadir", name: "Solar Nadir", symbol: "☀️⏬" },
  { body: "moon", kind: "rise", name: "Moonrise", symbol: "🌙🔼" },
  { body: "moon", kind: "zenith", name: "Lunar Zenith", symbol: "🌙⏫" },
  { body: "moon", kind: "set", name: "Moonset", symbol: "🌙🔽" },
  { body: "moon", kind: "nadir", name: "Lunar Nadir", symbol: "🌙⏬" },
];

/** The spans the Moon is above and below the horizon. */
export const MOON_SPANS: readonly MoonSpan[] = [
  { from: "Moonrise", name: "Moon Up", symbol: "🌙", to: "Moonset" },
  { from: "Moonset", name: "Moon Down", symbol: "🌑", to: "Moonrise" },
];
