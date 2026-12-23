import { createContext } from "react";

// 🔐 Private Constants

const GLYPH_BY_PLANET = {
  Jupiter: "♃",
  Mars: "♂",
  Mercury: "☿",
  Neptune: "♆",
  Pluto: "♇",
  Saturn: "♄",
  Uranus: "♅",
  Venus: "♀",
} as const;

/** The mark of each of a planet's points, drawn after the planet. */
const GLYPH_BY_PLANET_POINT = {
  Aphelion: "❄️",
  "Empty Focus": "◉",
  "North Node": "☊",
  Perihelion: "🔥",
  "South Node": "☋",
} as const;

/** The solstices, equinoxes and days between, which intervals are named for. */
const GLYPH_BY_SOLAR_DAY = {
  "Autumnal Equinox": "🍂",
  Beltane: "🌼",
  Imbolc: "🐑",
  Lammas: "🌾",
  Samhain: "🎃",
  "Summer Solstice": "🌞",
  "Vernal Equinox": "🌸",
  "Winter Solstice": "☃️",
} as const;

// 🔑 Public Constants

/**
 * The icon a tag gets with no icon or symbol.
 */
export const GENERIC_TAG_ICON = "tag";

/**
 * The icon of a tag by name, when it has no symbol.
 */
export const ICON_BY_TAG_NAME: Readonly<Record<string, string>> = {
  Unique: "fingerprint",
};

/**
 * No tag has an icon.
 */
export const NO_TAG_ICONS: ReadonlyMap<string, string> = new Map();

/**
 * Passes each tag's icon, by id, to the pills.
 */
export const TagIconsContext =
  createContext<ReadonlyMap<string, string>>(NO_TAG_ICONS);

/**
 * A tag's symbol by name: bodies, signs, aspects, moon phases.
 */
export const GLYPH_BY_TAG_NAME: Readonly<Record<string, string>> = {
  // Planets, each alone and beside each of its points
  ...GLYPH_BY_PLANET,
  ...Object.fromEntries(
    Object.entries(GLYPH_BY_PLANET).flatMap(([planet, glyph]) =>
      Object.entries(GLYPH_BY_PLANET_POINT).map(([point, mark]) => [
        `${planet} ${point}`,
        `${glyph}${mark}`,
      ]),
    ),
  ),
  // Luminaries and asteroids
  Astraea: "⯙",
  Ceres: "⚳",
  Chiron: "⚷",
  Eris: "⯰",
  Gonggong: "🝽",
  Haumea: "🝻",
  Hebe: "⬡",
  Hygiea: "⯚",
  Ixion: "⬢",
  Juno: "⚵",
  Makemake: "🝼",
  Moon: "🌙",
  Nessus: "⯜",
  Orcus: "🝿",
  Pallas: "⚴",
  Pholus: "⯛",
  Quaoar: "🝾",
  Sedna: "⯲",
  Sun: "☀️",
  Typhon: "⬟",
  Vesta: "⚶",
  // Points of the Earth and the Moon; ≈ marks the mean and interpolated ones
  "Earth Aphelion": "🌍❄️",
  "Earth Perihelion": "🌍🔥",
  "Interpolated Lunar Apogee": "🌚≈",
  "Interpolated Lunar Perigee": "🌝≈",
  Lilith: "⚸",
  "Mean Lunar Node": "🌙☊≈",
  "North Lunar Node": "🌙☊",
  "South Lunar Node": "🌙☋",
  // Deep-sky points
  "Andromeda Galaxy": "✵",
  "Cmb Dipole Apex": "✧",
  "Crab Nebula": "✸",
  "Dipole Repeller": "✼",
  "Galactic Center": "✺",
  "Galactic North Pole": "✻",
  "Great Attractor": "⊛",
  "Orion Nebula": "❂",
  Pleiades: "✽",
  "Shapley Attractor": "✹",
  "Solar Apex": "➶",
  "Supergalactic Center": "✷",
  // Groups of two or three bodies or points, by their members
  Benefic: "♃♀",
  Luminary: "☀️🌙",
  Malefic: "♄♂",
  Outer: "♅♆♇",
  Personal: "☿♀♂",
  "Planetary Apsis": "🔥❄️",
  "Planetary Focus": "◉",
  "Planetary Node": "☊☋",
  Social: "♃♄",
  "Solar Apsis": "🌍🔥❄️",
  // Signs
  Aquarius: "♒",
  Aries: "♈",
  Cancer: "♋",
  Capricorn: "♑",
  Gemini: "♊",
  Leo: "♌",
  Libra: "♎",
  Pisces: "♓",
  Sagittarius: "♐",
  Scorpio: "♏",
  Taurus: "♉",
  Virgo: "♍",
  // Aspects
  Biquintile: "±",
  Conjunct: "☌",
  Decile: "⊥",
  Novile: "N",
  Opposite: "☍",
  Quincunx: "⚻",
  Quintile: "⬠",
  Semisextile: "⚺",
  Semisquare: "∠",
  Septile: "S",
  Sesquiquadrate: "⚼",
  Sextile: "⚹",
  Square: "□",
  Tredecile: "∓",
  Trine: "△",
  Undecile: "U",
  // Harmonics, by the aspect that divides the circle by each
  "Harmonic 1": "☌",
  "Harmonic 2": "☍",
  "Harmonic 3": "△",
  "Harmonic 4": "□",
  "Harmonic 5": "⬠",
  "Harmonic 6": "⚹",
  "Harmonic 7": "S",
  "Harmonic 8": "∠",
  "Harmonic 9": "N",
  "Harmonic 10": "⊥",
  "Harmonic 11": "U",
  "Harmonic 12": "⚺",
  // An aspect's phases, with the arrows its events open with
  Dissolving: "⬅️",
  Forming: "➡️",
  // Elements, modalities and polarities
  Air: "🜁",
  Cardinal: "✚",
  Earth: "🜃",
  Fire: "🜂",
  Fixed: "■",
  Mutable: "∿",
  Negative: "⚋",
  Positive: "⚊",
  Water: "🜄",
  // The planets' cycles: their markers, directions and the aspects of their stages
  Conjunction: "☌",
  Martian: "♂",
  Mercurian: "☿",
  Opposition: "☍",
  Prograde: "↪️",
  Retrograde: "↩️",
  Venusian: "♀",
  // The planets' phases with the Sun, with the symbols their events carry
  Brightest: "🔆",
  "Eastern Brightest": "🔆",
  "Eastern Elongation": "📏➡️",
  Elongation: "📏",
  "Evening Rise": "🌇↥",
  "Evening Set": "🌇↧",
  "Evening Visibility": "🌇",
  "Inferior Conjunction": "🌑☌",
  "Morning Rise": "🌄↥",
  "Morning Set": "🌄↧",
  "Morning Visibility": "🌄",
  "Rise and set": "↥↧",
  "Solar Conjunction": "🌕☌",
  "Solar Opposition": "🌕☍",
  "Superior Conjunction": "🌕☌",
  Visibility: "🌄🌇",
  "Western Brightest": "🔆",
  "Western Elongation": "📏⬅️",
  // The Sun's and the Moon's days and eclipses, told apart by the luminary
  "Eclipse / Lunar": "🌙🐉",
  "Eclipse / Solar": "☀️🐉",
  Geocentric: "🌐",
  Lunar: "🌙",
  "Lunar / Nadir": "🌙⏬",
  "Lunar / Rise": "🌙🔼",
  "Lunar / Set": "🌙🔽",
  "Lunar / Zenith": "🌙⏫",
  "Moon Down": "🌑",
  "Moon Up": "🌙",
  Nadir: "⏬",
  Rise: "🔼",
  Set: "🔽",
  Solar: "☀️",
  "Solar / Nadir": "☀️⏬",
  "Solar / Rise": "☀️🔼",
  "Solar / Set": "☀️🔽",
  "Solar / Zenith": "☀️⏫",
  Topocentric: "📍",
  Zenith: "⏫",
  // The Sun's nearing and leaving of the Earth
  Aphelion: "☀️❄️",
  Helios: "☀️🔥❄️",
  "Helios / Advancing": "☀️🔥",
  "Helios / Retreating": "☀️❄️",
  Perihelion: "☀️🔥",
  // The Moon's nearing and leaving of the Earth, by the apsis it moves toward
  Apsides: "🔥❄️",
  "Apsides / Advancing": "🌝",
  "Apsides / Retreating": "🌚",
  // Moon phases and the Moon's apsides
  Apogee: "🌚",
  "First Quarter": "🌓",
  Full: "🌕",
  "Last Quarter": "🌗",
  "Lunar Apogee": "🌚",
  "Lunar Perigee": "🌝",
  New: "🌑",
  Perigee: "🌝",
  "Waning Crescent": "🌘",
  "Waning Gibbous": "🌖",
  "Waxing Crescent": "🌒",
  "Waxing Gibbous": "🌔",
  // Days of the Sun's year, with the symbols their events carry
  ...GLYPH_BY_SOLAR_DAY,
  "Eleventh Hexadecan": "🧤",
  "Fifteenth Hexadecan": "🌨️",
  "Fifth Hexadecan": "⛱️",
  "First Hexadecan": "🌳",
  "Ninth Hexadecan": "🍁",
  "Seventh Hexadecan": "🎑",
  "Third Hexadecan": "🌻",
  "Thirteenth Hexadecan": "❄️",
  Yearly: "☀️",
  // The spans leaving and nearing those days
  ...Object.fromEntries(
    Object.entries(GLYPH_BY_SOLAR_DAY).flatMap(([day, glyph]) => [
      [`Post-${day}`, `${glyph}→`],
      [`Pre-${day}`, `→${glyph}`],
    ]),
  ),
  // Ingresses, with the symbols their events carry
  "First Decan": "1️⃣",
  "First Half": "→⛰",
  Half: "⛰",
  "Second Decan": "2️⃣",
  "Second Half": "⛰→",
  "Third Decan": "3️⃣",
  Transit: "→",
  "Transit / Full": "→",
  // The twilights, with the symbols their events carry
  "Astronomical Dawn": "🌠",
  "Astronomical Dusk": "🌌",
  "Astronomical Twilight": "🌌",
  "Civil Dawn": "🌄",
  "Civil Dusk": "🌇",
  Daylight: "☀️",
  "Nautical Dawn": "🌅",
  "Nautical Dusk": "🌉",
  "Nautical Twilight": "🌉",
  Night: "🌃",
  Twilight: "🌆",
  // Compound aspects: classes, patterns and stelliums by their bodies
  "3 Body": "✨",
  "4 Body": "🌟",
  "5 Body": "⭐",
  "6 Body": "💫",
  "7 Body": "🌠",
  "8 Body": "✴️",
  "9 Body": "✳️",
  "10 Body": "❇️",
  "11 Body": "🎇",
  "12 Body": "🎆",
  Boomerang: "🪃",
  Butterfly: "🦋",
  Cradle: "🛏",
  "Grand Cross": "➕",
  "Grand Trine": "△",
  Hammer: "🔨",
  Hexagram: "🔯",
  Hourglass: "⏳",
  Kite: "🪁",
  "Mystic Rectangle": "🚪",
  Pentagram: "⭐",
  Quadruple: "🌟",
  Quintuple: "⭐",
  Sextuple: "💫",
  Stellium: "🎆",
  Triple: "✨",
  "T Square": "⊤",
  Yod: "⚛",
};
