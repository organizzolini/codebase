// 🔐 Private Constants

// 🔑 Public Constants

/** Maps orbital motion directions to emoji symbols. */
export const symbolByOrbitalDirection = {
  direct: "↪️",
  prograde: "↪️",
  retrograde: "↩️",
} as const;

/** Maps the phases and synodic events of Venus and Mercury to emoji. */
export const symbolByInnerPlanetPhase = {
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
