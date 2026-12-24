// 🔐 Private Constants

/** Each eclipse's icon, by its type and luminary. */
export const FILE_BY_ECLIPSE: Readonly<Record<string, string>> = {
  "Annular Solar": "annular-solar-eclipse-icon.svg",
  "Hybrid Solar": "hybrid-solar-eclipse-icon.svg",
  "Partial Lunar": "partial-lunar-eclipse-icon.svg",
  "Partial Solar": "partial-solar-eclipse-icon.svg",
  "Penumbral Lunar": "penumbral-lunar-eclipse-icon.svg",
  "Total Lunar": "total-lunar-eclipse-icon.svg",
  "Total Solar": "total-solar-eclipse-icon.svg",
};

/** The luminary of a typed eclipse draws the whole eclipse. */
const ECLIPSE_FILES = Object.entries(FILE_BY_ECLIPSE).map(
  ([eclipse, file]) => [`${eclipse} Eclipse`.toLowerCase(), [file]] as const,
);

// 🔑 Public Constants

/**
 * Icon file for each symbol, keyed without variation selectors.
 */
export const FILE_BY_SYMBOL: Readonly<Record<string, string>> = {
  // Bodies
  "☀": "sun-icon.svg",
  "☊": "north-node-icon.svg",
  "☋": "south-node-icon.svg",
  "☿": "mercury-icon.svg",
  "♀": "venus-icon.svg",
  "♂": "mars-icon.svg",
  "♃": "jupiter-icon.svg",
  "♄": "saturn-icon.svg",
  "♅": "uranus-icon.svg",
  "♆": "neptune-icon.svg",
  "♇": "pluto-icon.svg",
  "⚳": "ceres-icon.svg",
  "⚴": "pallas-icon.svg",
  "⚵": "juno-icon.svg",
  "⚶": "vesta-icon.svg",
  "⚷": "chiron-icon.svg",
  "⚸": "lilith-icon.svg",
  "⬟": "typhon-icon.svg",
  "⬡": "hebe-icon.svg",
  "⬢": "ixion-icon.svg",
  "⯙": "astraea-icon.svg",
  "⯚": "hygiea-icon.svg",
  "⯛": "pholus-icon.svg",
  "⯜": "nessus-icon.svg",
  "⯰": "eris-icon.svg",
  "⯲": "sedna-icon.svg",
  "🌍": "earth-icon.svg",
  "🌙": "moon-icon.svg",
  "🝻": "haumea-icon.svg",
  "🝼": "makemake-icon.svg",
  "🝽": "gonggong-icon.svg",
  "🝾": "quaoar-icon.svg",
  "🝿": "orcus-icon.svg",
  // Signs
  "♈": "aries-icon.svg",
  "♉": "taurus-icon.svg",
  "♊": "gemini-icon.svg",
  "♋": "cancer-icon.svg",
  "♌": "leo-icon.svg",
  "♍": "virgo-icon.svg",
  "♎": "libra-icon.svg",
  "♏": "scorpio-icon.svg",
  "♐": "sagitarius-icon.svg",
  "♑": "capricorn-icon.svg",
  "♒": "aquarius-icon.svg",
  "♓": "pisces-icon.svg",
  // Elements, modalities and polarities
  "∿": "mutable-icon.svg",
  "■": "fixed-icon.svg",
  "✚": "cardinal-icon.svg",
  "⚊": "positive-icon.svg",
  "⚋": "negative-icon.svg",
  "🜁": "air-icon.svg",
  "🜂": "fire-icon.svg",
  "🜃": "earth-element-icon.svg",
  "🜄": "water-icon.svg",
  // Aspects
  "±": "biquintile-144-icon.svg",
  "∓": "tridecile-108-icon.svg",
  "∠": "octile-45-icon.svg",
  "∥": "parallel-icon.svg",
  "⊥": "decile-36-icon.svg",
  "⋕": "contraparallel-icon.svg",
  "□": "square-90-icon.svg",
  "△": "trine-120-icon.svg",
  "☌": "conjunction-0-icon.svg",
  "☍": "opposition-180-icon.svg",
  "⚹": "sextile-60-icon.svg",
  "⚺": "semisextile-30-icon.svg",
  "⚻": "quincunx-150-icon.svg",
  "⚼": "trioctile-135-icon.svg",
  "⬠": "quintile-72-icon.svg",
  N: "novile-40-icon.svg",
  S: "septile-51.43-icon.svg",
  U: "undecile-32.7-icon.svg",
  // Patterns and the stellium the data writes
  "⊤": "t-square-icon.svg",
  "⏳": "hourglass-icon.svg",
  "⚛": "yod-icon.svg",
  "✨": "triple-stellium-icon.svg",
  "✳": "nonuple-stellium-icon.svg",
  "✴": "octuple-stellium-icon.svg",
  "❇": "decuple-stellium-icon.svg",
  "➕": "grand-cross-icon.svg",
  "⭐": "pentagram-icon.svg",
  "🌟": "quadruple-stellium-icon.svg",
  "🌠": "septuple-stellium-icon.svg",
  "🎆": "duodecuple-stellium-icon.svg",
  "🎇": "undecuple-stellium-icon.svg",
  "💫": "sextuple-stellium-icon.svg",
  "🔨": "hammer-icon.svg",
  "🔯": "hexagram-icon.svg",
  "🦋": "butterfly-icon.svg",
  "🪁": "kite-icon.svg",
  "🪃": "boomerang-icon.svg",
  "🚪": "mystic-rectangle-icon.svg",
  "🛏": "cradle-icon.svg",
  // Lunar phases
  "🌑": "new-moon-icon.svg",
  "🌒": "waxing-crescent-moon-icon.svg",
  "🌓": "first-quarter-moon-icon.svg",
  "🌔": "waxing-gibbous-moon-icon.svg",
  "🌕": "full-moon-icon.svg",
  "🌖": "waning-gibbous-moon-icon.svg",
  "🌗": "last-quarter-moon-icon.svg",
  "🌘": "waning-crescent-moon-icon.svg",
  // Daily cycles and phases of the inner planets
  "⏫": "zenith-icon.svg",
  "⏬": "nadir-icon.svg",
  "🌄": "morning-star-icon.svg",
  "🌇": "evening-star-icon.svg",
  "🔆": "maximum-brightness-icon.svg",
  "🔼": "rising-icon.svg",
  "🔽": "setting-icon.svg",
  // Directions, ingresses, apsides and the planets' cycles
  "→": "ingress-icon.svg",
  "↥": "rising-icon.svg",
  "↧": "setting-icon.svg",
  "↩": "retrograde-icon.svg",
  "↪": "prograde-icon.svg",
  "⛰": "ingress-peak-icon.svg",
  "❄": "apoapsis-icon.svg",
  "➡": "east-elongation-icon.svg",
  "⬅": "west-elongation-icon.svg",
  // An eclipse's phases and frames
  "▶": "eclipse-beginning-icon.svg",
  "◀": "eclipse-ending-icon.svg",
  "🌐": "geocentric-eclipse-icon.svg",
  "🎯": "eclipse-maximum-icon.svg",
  "📍": "local-eclipse-icon.svg",
  "📏": "elongation-icon.svg",
  "🔥": "periapsis-icon.svg",
  // Seasons
  "☃": "yule-icon.svg",
  "🌞": "litha-icon.svg",
  "🌸": "ostara-icon.svg",
  "🌼": "beltane-icon.svg",
  "🌾": "lammas-icon.svg",
  "🍂": "mabon-icon.svg",
  "🎃": "samhain-icon.svg",
  "🐑": "imbolc-icon.svg",
  // Deep-sky points, an orbit's empty focus, and what is mean or interpolated
  "≈": "mean-or-interpolated-icon.svg",
  "⊛": "great-attractor-icon.svg",
  "◉": "empty-focus-icon.svg",
  "✧": "cmb-dipole-apex-icon.svg",
  "✵": "andromeda-galaxy-icon.svg",
  "✷": "supergalactic-center-icon.svg",
  "✸": "crab-nebula-icon.svg",
  "✹": "shapley-attractor-icon.svg",
  "✺": "galactic-center-icon.svg",
  "✻": "galactic-north-pole-icon.svg",
  "✼": "dipole-repeller-icon.svg",
  "✽": "pleiades-icon.svg",
  "❂": "orion-nebula-icon.svg",
  "➶": "solar-apex-icon.svg",
};

/**
 * Symbols drawn as several icons: the Moon's points and the dragon.
 */
export const FILES_BY_COMPOSITE_SYMBOL: Readonly<
  Record<string, readonly string[]>
> = {
  "◒": ["moon-icon.svg", "periapsis-icon.svg", "mean-or-interpolated-icon.svg"],
  "◔": [
    "moon-icon.svg",
    "north-node-icon.svg",
    "mean-or-interpolated-icon.svg",
  ],
  "◕": ["moon-icon.svg", "apoapsis-icon.svg", "mean-or-interpolated-icon.svg"],
  "🌚": ["moon-icon.svg", "apoapsis-icon.svg"],
  "🌝": ["moon-icon.svg", "periapsis-icon.svg"],
  "🐉": ["north-node-icon.svg", "south-node-icon.svg"],
};

/**
 * Decan icons, keyed by the keycap digit an ingress writes.
 */
export const FILE_BY_DECAN: Readonly<Record<string, string>> = {
  "1": "ingress-first-decan-icon.svg",
  "2": "ingress-second-decan-icon.svg",
  "3": "ingress-third-decan-icon.svg",
};

/**
 * Files for a shared symbol, by words in the event's name.
 */
export const FILES_BY_NAMED_SYMBOL: Readonly<
  Record<
    string,
    readonly (readonly [words: string, files: readonly string[]])[]
  >
> = {
  "1": [["in decan", ["first-decan-icon.svg"]]],
  "2": [["in decan", ["second-decan-icon.svg"]]],
  "3": [["in decan", ["third-decan-icon.svg"]]],
  "↩": [["stationary", ["station-icon.svg", "retrograde-icon.svg"]]],
  "↪": [["stationary", ["station-icon.svg", "prograde-icon.svg"]]],
  "△": [["grand trine", ["grand-trine-icon.svg"]]],
  "☀": ECLIPSE_FILES,
  "⛰": [
    ["in first half", ["first-half-icon.svg"]],
    ["in second half", ["second-half-icon.svg"]],
  ],
  "⭐": [
    ["5 body", ["quintuple-stellium-icon.svg"]],
    ["stellium", ["quintuple-stellium-icon.svg"]],
  ],
  "🌄": [
    ["closing", ["morning-closing-icon.svg"]],
    ["widening", ["morning-widening-icon.svg"]],
  ],
  "🌇": [
    ["closing", ["evening-closing-icon.svg"]],
    ["widening", ["evening-widening-icon.svg"]],
  ],
  "🌙": ECLIPSE_FILES,
  // A typed eclipse's icon stands for its dragon too
  "🐉": ECLIPSE_FILES.map(([words]) => [words, []] as const),
};

/**
 * Icons keyed by event name, where a symbol is shared.
 */
export const FILE_BY_EVENT_NAME: Readonly<Record<string, string>> = {
  "Astronomical Dawn": "astronomical-dawn-icon.svg",
  "Astronomical Dusk": "astronomical-dusk-icon.svg",
  "Astronomical Twilight": "astronomical-dusk-icon.svg",
  "Astronomical Twilight (Evening)": "astronomical-dusk-icon.svg",
  "Astronomical Twilight (Morning)": "astronomical-dawn-icon.svg",
  Autumn: "autumn-icon.svg",
  "Beltane to Litha": "beltane-to-litha-icon.svg",
  "Brightening Half of the Year": "brightening-icon.svg",
  "Brighter Half of the Year": "brighter-icon.svg",
  "Civil Dawn": "civil-dawn-icon.svg",
  "Civil Dusk": "civil-dusk-icon.svg",
  "Civil Twilight (Evening)": "civil-dusk-icon.svg",
  "Civil Twilight (Morning)": "civil-dawn-icon.svg",
  "Darkening Half of the Year": "darkening-icon.svg",
  "Darker Half of the Year": "darker-icon.svg",
  Daylight: "day-icon.svg",
  "Eleventh Hexadecan": "eleventh-hexadecan-icon.svg",
  "Fifteenth Hexadecan": "fifteenth-hexadecan-icon.svg",
  "Fifth Hexadecan": "fifth-hexadecan-icon.svg",
  "First Hexadecan": "first-hexadecan-icon.svg",
  "Imbolc to Ostara": "imbolc-to-ostara-icon.svg",
  "Lammas to Mabon": "lammas-to-mabon-icon.svg",
  "Litha to Lammas": "litha-to-lammas-icon.svg",
  "Mabon to Samhain": "mabon-to-samhain-icon.svg",
  "Moon Down": "moon-down-icon.svg",
  "Moon Up": "moon-up-icon.svg",
  "Nautical Dawn": "nautical-dawn-icon.svg",
  "Nautical Dusk": "nautical-dusk-icon.svg",
  "Nautical Twilight": "nautical-dusk-icon.svg",
  "Nautical Twilight (Evening)": "nautical-dusk-icon.svg",
  "Nautical Twilight (Morning)": "nautical-dawn-icon.svg",
  Night: "night-icon.svg",
  "Ninth Hexadecan": "ninth-hexadecan-icon.svg",
  "Ostara to Beltane": "ostara-to-beltane-icon.svg",
  "Post-Autumnal Equinox": "mabon-to-ninth-hexadecan-icon.svg",
  "Post-Beltane": "beltane-to-third-hexadecan-icon.svg",
  "Post-Imbolc": "imbolc-to-fifteenth-hexadecan-icon.svg",
  "Post-Lammas": "lammas-to-seventh-hexadecan-icon.svg",
  "Post-Samhain": "samhain-to-eleventh-hexadecan-icon.svg",
  "Post-Summer Solstice": "litha-to-fifth-hexadecan-icon.svg",
  "Post-Vernal Equinox": "ostara-to-first-hexadecan-icon.svg",
  "Post-Winter Solstice": "yule-to-thirteenth-hexadecan-icon.svg",
  "Pre-Autumnal Equinox": "seventh-hexadecan-to-mabon-icon.svg",
  "Pre-Beltane": "first-hexadecan-to-beltane-icon.svg",
  "Pre-Imbolc": "thirteenth-hexadecan-to-imbolc-icon.svg",
  "Pre-Lammas": "fifth-hexadecan-to-lammas-icon.svg",
  "Pre-Samhain": "ninth-hexadecan-to-samhain-icon.svg",
  "Pre-Summer Solstice": "third-hexadecan-to-litha-icon.svg",
  "Pre-Vernal Equinox": "fifteenth-hexadecan-to-ostara-icon.svg",
  "Pre-Winter Solstice": "eleventh-hexadecan-to-yule-icon.svg",
  "Samhain to Yule": "samhain-to-yule-icon.svg",
  "Seventh Hexadecan": "seventh-hexadecan-icon.svg",
  Spring: "spring-icon.svg",
  Summer: "summer-icon.svg",
  "Third Hexadecan": "third-hexadecan-icon.svg",
  "Thirteenth Hexadecan": "thirteenth-hexadecan-icon.svg",
  Twilight: "civil-dusk-icon.svg",
  Winter: "winter-icon.svg",
  "Yule to Imbolc": "yule-to-imbolc-icon.svg",
};

export const KEYCAP = "\u20E3";

/**
 * Arrow icons opening an aspect name: forming or dissolving.
 */
export const FILE_BY_LEADING_SYMBOL: Readonly<Record<string, string>> = {
  "➡": "aspect-forming-icon.svg",
  "⬅": "aspect-dissolving-icon.svg",
};

/**
 * Where the files are served from, by file name.
 */
export const URL_BY_FILE: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../../../../../../../assets/icons/*", {
      eager: true,
      import: "default",
      query: "?url",
    }),
  ).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1), url]),
);

/**
 * Variation selectors for text or emoji looks; icons ignore them.
 */
export const VARIATION_SELECTORS = new Set(["\uFE0E", "\uFE0F"]);
