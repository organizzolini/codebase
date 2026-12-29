import { createContext } from "react";

import { FILE_BY_EVENT_NAME } from "../event-glyphs/hooks/use-event-icons/use-event-icons.constants";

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
 * The icon an attribute gets with no icon or symbol.
 */
export const GENERIC_ATTRIBUTE_ICON = "tag";

/**
 * The icon of an attribute by name, when it has no symbol.
 */
export const ICON_BY_ATTRIBUTE_NAME: Readonly<Record<string, string>> = {
  Unique: "fingerprint",
};

/**
 * No attribute has an icon.
 */
export const NO_ATTRIBUTE_ICONS: ReadonlyMap<string, string> = new Map();

/**
 * Passes each attribute's icon, by id, to the pills.
 */
export const AttributeIconsContext =
  createContext<ReadonlyMap<string, string>>(NO_ATTRIBUTE_ICONS);

/**
 * An attribute's own icon file, its symbol being shared or missing.
 */
export const FILE_BY_ATTRIBUTE_NAME: Readonly<Record<string, string>> = {
  ...FILE_BY_EVENT_NAME,
  // Fields and event types whose lucide icons another attribute leads with
  "Aspect Nature": "neutral-nature-icon.svg",
  "Aspect Stage": "aspect-exact-icon.svg",
  "Compound Aspect": "hexagram-icon.svg",
  "Deep Sky": "andromeda-galaxy-icon.svg",
  Eclipse: "total-solar-eclipse-icon.svg",
  "Eclipse Stage": "eclipse-maximum-icon.svg",
  "Simple Aspect": "trine-120-icon.svg",
  "Synodic Phase": "elongation-icon.svg",
  // Aspect classes, natures and phases
  Dissolving: "aspect-dissolving-icon.svg",
  Exact: "aspect-exact-icon.svg",
  Forming: "aspect-forming-icon.svg",
  Hard: "hard-nature-icon.svg",
  Major: "major-aspects-icon.svg",
  Minor: "minor-aspects-icon.svg",
  Neutral: "neutral-nature-icon.svg",
  Soft: "soft-nature-icon.svg",
  Specialty: "specialty-aspects-icon.svg",
  // Groups of asteroids
  Asteroid: "asteroids-icon.svg",
  Centaur: "centaurs-icon.svg",
  "Main Belt": "main-belt-icon.svg",
  "Trans-Neptunian": "trans-neptunian-icon.svg",
  "Trans Neptunian": "trans-neptunian-icon.svg",
  // Planets' directions and their phases with the Sun
  Closing: "closing-icon.svg",
  Direction: "direction-icon.svg",
  "Evening Closing": "evening-closing-icon.svg",
  "Evening Widening": "evening-widening-icon.svg",
  "Morning Closing": "morning-closing-icon.svg",
  "Morning Widening": "morning-widening-icon.svg",
  Station: "station-icon.svg",
  Widening: "widening-icon.svg",
  // Parts of a sign, what signs imply, and dignities
  Detriment: "detriment-icon.svg",
  Domicile: "domicile-icon.svg",
  Element: "elements-icon.svg",
  Exaltation: "exaltation-icon.svg",
  Fall: "fall-icon.svg",
  "First Decan": "first-decan-icon.svg",
  "First Half": "first-half-icon.svg",
  Modality: "modality-icon.svg",
  Peregrine: "peregrine-icon.svg",
  "Second Decan": "second-decan-icon.svg",
  "Second Half": "second-half-icon.svg",
  "Sign Polarity": "polarity-icon.svg",
  "Third Decan": "third-decan-icon.svg",
  // Eclipses by type and stage
  "Eclipse Stage / Beginning": "eclipse-beginning-icon.svg",
  "Eclipse Stage / Ending": "eclipse-ending-icon.svg",
  "Eclipse Stage / Maximum": "eclipse-maximum-icon.svg",
  "Eclipse Type / Annular": "annular-solar-eclipse-icon.svg",
  "Eclipse Type / Hybrid": "hybrid-solar-eclipse-icon.svg",
  "Eclipse Type / Partial": "partial-solar-eclipse-icon.svg",
  "Eclipse Type / Penumbral": "penumbral-lunar-eclipse-icon.svg",
  "Eclipse Type / Total": "total-solar-eclipse-icon.svg",
  "Event Subtype / Eclipse": "total-solar-eclipse-icon.svg",
  "Event Type / Eclipse": "total-solar-eclipse-icon.svg",
  // How long an event lasts
  Boundary: "boundary-icon.svg",
  Centuries: "centuries-icon.svg",
  Days: "days-icon.svg",
  Decades: "decades-icon.svg",
  Hours: "hours-icon.svg",
  Minutes: "minutes-icon.svg",
  Months: "months-icon.svg",
  Perfective: "perfective-icon.svg",
  Progressive: "progressive-icon.svg",
  Weeks: "weeks-icon.svg",
  Years: "years-icon.svg",
  // The periods dates group by, drawn as their lengths; Weekday has no artwork
  Century: "centuries-icon.svg",
  Day: "days-icon.svg",
  Decade: "decades-icon.svg",
  Hour: "hours-icon.svg",
  Month: "months-icon.svg",
  Week: "weeks-icon.svg",
  Year: "years-icon.svg",
  // The Sun's year and the Moon's month
  Brightening: "brightening-icon.svg",
  Brighter: "brighter-icon.svg",
  Darkening: "darkening-icon.svg",
  Darker: "darker-icon.svg",
  Eighths: "eighths-icon.svg",
  "Event Subtype / Lunar Phase": "lunar-phase-icon.svg",
  Hexadecans: "hexadecan-icon.svg",
  "Moon Phase": "lunar-phase-icon.svg",
  Quarters: "quarters-icon.svg",
  Season: "seasons-icon.svg",
  // The year's season spans, drawn as their seasons
  "Autumn Season": "autumn-icon.svg",
  "Spring Season": "spring-icon.svg",
  "Summer Season": "summer-icon.svg",
  "Winter Season": "winter-icon.svg",
};

/**
 * An attribute's symbol by name: bodies, signs, aspects, moon phases.
 */
export const GLYPH_BY_ATTRIBUTE_NAME: Readonly<Record<string, string>> = {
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
  "Earth Apsis": "🌍🔥❄️",
  Luminary: "☀️🌙",
  Malefic: "♄♂",
  Outer: "♅♆♇",
  Personal: "☿♀♂",
  "Planetary Apsis": "🔥❄️",
  "Planetary Focus": "◉",
  "Planetary Node": "☊☋",
  Social: "♃♄",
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
  Contraparallel: "⋕",
  Decile: "⊥",
  Novile: "N",
  Opposite: "☍",
  Parallel: "∥",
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
  "Body Class / Lunar": "🌙",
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
  "Stations Prograde": "↪️",
  "Stations Retrograde": "↩️",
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
  "Rise and Set": "↥↧",
  "Solar Conjunction": "🌕☌",
  "Solar Opposition": "🌕☍",
  "Superior Conjunction": "🌕☌",
  Visibility: "🌄🌇",
  "Western Brightest": "🔆",
  "Western Elongation": "📏⬅️",
  // The Sun's and the Moon's days and eclipses, told apart by the luminary
  Geocentric: "🌐",
  "Lunar Day": "🌙",
  "Lunar Eclipse": "🌙🐉",
  "Lunar Nadir": "🌙⏬",
  "Lunar Zenith": "🌙⏫",
  "Moon Down": "🌑",
  Moonrise: "🌙🔼",
  Moonset: "🌙🔽",
  "Moon Up": "🌙",
  "Solar Day": "☀️",
  "Solar Eclipse": "☀️🐉",
  "Solar Nadir": "☀️⏬",
  "Solar Zenith": "☀️⏫",
  Sunrise: "☀️🔼",
  Sunset: "☀️🔽",
  Topocentric: "📍",
  // The Sun's nearing and leaving of the Earth
  Aphelion: "☀️❄️",
  Perihelion: "☀️🔥",
  "Solar Apsis": "☀️🔥❄️",
  "Solar Apsis / Advancing": "☀️🔥",
  "Solar Apsis / Retreating": "☀️❄️",
  // The Moon's nearing and leaving of the Earth, by the apsis it moves toward
  "Lunar Apsis": "🔥❄️",
  "Lunar Apsis / Advancing": "🌝",
  "Lunar Apsis / Retreating": "🌚",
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
  "Solar Year": "☀️",
  "Third Hexadecan": "🌻",
  "Thirteenth Hexadecan": "❄️",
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
  "Second Decan": "2️⃣",
  "Second Half": "⛰→",
  "Sign Transit": "→",
  "Third Decan": "3️⃣",
  Whole: "→",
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
  "3 Bodies": "✨",
  "4 Bodies": "🌟",
  "5 Bodies": "⭐",
  "6 Bodies": "💫",
  "7 Bodies": "🌠",
  "8 Bodies": "✴️",
  "9 Bodies": "✳️",
  "10 Bodies": "❇️",
  "11 Bodies": "🎇",
  "12 Bodies": "🎆",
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
  Stellium: "🎆",
  "T Square": "⊤",
  Yod: "⚛",
};
