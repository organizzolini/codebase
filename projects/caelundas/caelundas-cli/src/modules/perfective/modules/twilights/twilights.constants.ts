import type { TwilightBoundary, TwilightSpan } from "./twilights.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Minutes between search probes, inside the shortest twilight. */
export const TWILIGHT_SEARCH_STEP_MINUTES = 10;

/** The day's twilight boundaries: civil 6°, nautical 12°, astronomical 18°. */
export const TWILIGHT_BOUNDARIES: readonly TwilightBoundary[] = [
  { degrees: 18, kind: "dawn", name: "Astronomical Dawn", symbol: "🌠" },
  { degrees: 12, kind: "dawn", name: "Nautical Dawn", symbol: "🌅" },
  { degrees: 6, kind: "dawn", name: "Civil Dawn", symbol: "🌄" },
  { degrees: 6, kind: "dusk", name: "Civil Dusk", symbol: "🌇" },
  { degrees: 12, kind: "dusk", name: "Nautical Dusk", symbol: "🌉" },
  { degrees: 18, kind: "dusk", name: "Astronomical Dusk", symbol: "🌌" },
];

/** The spans between twilight boundaries, from first light to first light. */
export const TWILIGHT_SPANS: readonly TwilightSpan[] = [
  {
    description: "Astronomical Twilight (Morning)",
    from: "Astronomical Dawn",
    symbol: "🌠",
    tag: "Astronomical Twilight",
    to: "Nautical Dawn",
  },
  {
    description: "Nautical Twilight (Morning)",
    from: "Nautical Dawn",
    symbol: "🌅",
    tag: "Nautical Twilight",
    to: "Civil Dawn",
  },
  {
    description: "Daylight",
    from: "Civil Dawn",
    symbol: "☀️",
    tag: "Daylight",
    to: "Civil Dusk",
  },
  {
    description: "Nautical Twilight (Evening)",
    from: "Civil Dusk",
    symbol: "🌉",
    tag: "Nautical Twilight",
    to: "Nautical Dusk",
  },
  {
    description: "Astronomical Twilight (Evening)",
    from: "Nautical Dusk",
    symbol: "🌌",
    tag: "Astronomical Twilight",
    to: "Astronomical Dusk",
  },
  {
    description: "Night",
    from: "Astronomical Dusk",
    symbol: "🌃",
    tag: "Night",
    to: "Astronomical Dawn",
  },
];
