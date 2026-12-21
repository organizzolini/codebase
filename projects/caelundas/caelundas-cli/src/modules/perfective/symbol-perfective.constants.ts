// 🔐 Private Constants

// 🔑 Public Constants

/** Maps orbital motion directions to emoji symbols. */
export const symbolByOrbitalDirection = {
  direct: "↪️",
  prograde: "↪️",
  retrograde: "↩️",
} as const;

/** Maps Venus's phases and synodic events to emoji combinations. */
export const symbolByVenusianPhase = {
  "eastern brightest": "🔆",
  "eastern elongation": "📏➡️",
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
  "inferior conjunction": "🌑☌",
  "morning rise": "🌄↥",
  "morning set": "🌄↧",
  "superior conjunction": "🌕☌",
  "western brightest": "🔆",
  "western elongation": "⬅️📏",
} as const;

/** Maps Mercury's phases and synodic events to emoji combinations. */
export const symbolByMercurianPhase = {
  "eastern brightest": "🔆",
  "eastern elongation": "📏➡️",
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
  "inferior conjunction": "🌑☌",
  "morning rise": "🌄↥",
  "morning set": "🌄↧",
  "superior conjunction": "🌕☌",
  "western brightest": "🔆",
  "western elongation": "⬅️📏",
} as const;

/** Maps Mars's phases and synodic events to emoji combinations. */
export const symbolByMartianPhase = {
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
  "morning rise": "🌄↥",
  "morning set": "🌄↧",
  "solar conjunction": "🌕☌",
  "solar opposition": "🌕☍",
} as const;
