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
  "inferior conjunction": "🌑☌",
  new: "🌑",

  "morning rise": "🌄↥",
  "morning set": "🌄↧",
  "western brightest": "🔆",
  "western elongation": "⬅️📏",

  full: "🌕",
  "superior conjunction": "🌕☌",

  "eastern brightest": "🔆",
  "eastern elongation": "📏➡️",
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
} as const;

/** Maps Mercury's phases and synodic events to emoji combinations. */
export const symbolByMercurianPhase = {
  "inferior conjunction": "🌑☌",
  new: "🌑",
  "promethian conjunction": "🌑☌",

  "morning rise": "🌄↥",
  "morning set": "🌄↧",
  "western brightest": "🔆",
  "western elongation": "⬅️📏",

  "epimethian conjunction": "🌕☌",
  full: "🌕",
  "superior conjunction": "🌕☌",

  "eastern brightest": "🔆",
  "eastern elongation": "📏➡️",
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
} as const;

/** Maps Mars's phases and synodic events to emoji combinations. */
export const symbolByMartianPhase = {
  conjunction: "🌑☌",
  "morning star": "🌄🌟",
  new: "🌑",

  "morning first": "🌄🌖",
  "morning rise": "🌄↥",
  "morning set": "🌄↧",

  "evening star": "🌇🌟",
  full: "🌕",
  opposition: "🌕☍",

  brightest: "🌟",

  "evening last": "🌇🌘",
  "evening rise": "🌇↥",
  "evening set": "🌇↧",
} as const;
