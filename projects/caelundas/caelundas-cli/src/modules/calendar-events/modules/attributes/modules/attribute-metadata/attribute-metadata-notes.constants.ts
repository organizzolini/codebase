// 🔐 Private Constants

import { rows } from "./attribute-metadata.utilities";

import type {
  OrbitalPointKind,
  Sign,
} from "../../../../../ephemeris/ephemeris.types";

// 🔑 Public Constants

/** The values of Event Type. */
export const EVENT_TYPES = rows([
  ["Sign", "stars", "Transits of bodies through the signs."],
  ["Aspect", "triangle", "Simple aspects and compound aspect patterns."],
  ["Solar", "sun", "The Sun's year and the Earth's distance from the Sun."],
  ["Lunar", "moon", "The Moon's phases and its distance from the Earth."],
  ["Terrestrial", "sunrise", "The days of the Sun and the Moon, and twilight."],
  ["Planetary", "orbit", "Planets' directions and their phases with the Sun."],
  ["Eclipse", "eclipse", "Solar and lunar eclipses."],
]);

/** The animal or figure each sign is drawn as, by sign. */
export const SIGN_FIGURES: Readonly<Record<Sign, string>> = {
  aquarius: "the Water Bearer",
  aries: "the Ram",
  cancer: "the Crab",
  capricorn: "the Sea-Goat",
  gemini: "the Twins",
  leo: "the Lion",
  libra: "the Scales",
  pisces: "the Fish",
  sagittarius: "the Archer",
  scorpio: "the Scorpion",
  taurus: "the Bull",
  virgo: "the Maiden",
};

/** What each aspect is, named by its angle. */
export const ASPECT_NOTES: Readonly<Record<string, string>> = {
  Biquintile: "Bodies 144° apart: a creative, gifted link.",
  Conjunct: "Bodies at the same longitude, 0°: their energies merge.",
  Decile: "Bodies 36° apart: a faint, creative link.",
  Novile: "Bodies 40° apart: a subtle link of completion.",
  Opposite: "Bodies 180° apart: two sides pulling against each other.",
  Quincunx: "Bodies 150° apart: awkward, needing adjustment.",
  Quintile: "Bodies 72° apart: a creative, talent-making link.",
  Semisextile: "Bodies 30° apart: a mild, easily missed link.",
  Semisquare: "Bodies 45° apart: a small irritation.",
  Septile: "Bodies about 51.4° apart: a fated, elusive link.",
  Sesquiquadrate: "Bodies 135° apart: agitation that demands release.",
  Sextile: "Bodies 60° apart: an easy opening to cooperate.",
  Square: "Bodies 90° apart: friction that pushes toward action.",
  Tredecile: "Bodies 108° apart: a gentle, talented link.",
  Trine: "Bodies 120° apart: a harmonious flow.",
  Undecile: "Bodies about 32.7° apart: a faint, unusual link.",
};

/** What each compound aspect pattern is. */
export const PATTERN_NOTES: Readonly<Record<string, string>> = {
  Boomerang:
    "A yod with a fourth body opposite its apex and semisextile its base.",
  Butterfly:
    "Two squares bridged by a trine and a sextile, with quincunxes across.",
  Cradle: "Three sextiles in a row whose ends oppose, spanned by two trines.",
  "Grand Cross": "Four bodies in squares and oppositions: a tense cross.",
  "Grand Trine": "Three bodies 120° apart: a closed triangle of ease.",
  Hammer: "Two bodies in square, both sesquiquadrate a third: Thor's hammer.",
  Hexagram: "Six bodies in two interlocking grand trines, the Star of David.",
  Hourglass:
    "Two oppositions joined by semisquare and sesquiquadrate aspects: a hard rectangle.",
  Kite: "A grand trine with a fourth body opposite one of its points.",
  "Mystic Rectangle": "Two oppositions linked by sextiles and trines.",
  Pentagram: "Five bodies in a star of quintile and biquintile aspects.",
  "T Square": "Two bodies in opposition, both square a third.",
  Yod: "Two bodies in sextile, both quincunx a third.",
};

/** What each harmonic divides the circle into, by ordinal. */
export const HARMONIC_NOTES: readonly (readonly [string, string])[] = [
  ["1st", "the conjunction, a circle undivided"],
  ["2nd", "the opposition, a circle in halves"],
  ["3rd", "the trine, a circle in thirds"],
  ["4th", "the square, a circle in quarters"],
  ["5th", "the quintile family, a circle in fifths"],
  ["6th", "the sextile, a circle in sixths"],
  ["7th", "the septile family, a circle in sevenths"],
  ["8th", "the semisquare and sesquiquadrate, a circle in eighths"],
  ["9th", "the novile, a circle in ninths"],
  ["10th", "the decile and tredecile, a circle in tenths"],
  ["11th", "the undecile, a circle in elevenths"],
  ["12th", "the semisextile and quincunx, a circle in twelfths"],
];

/** What each body is. */
export const BODY_NOTES: Readonly<Record<string, string>> = {
  Astraea: "The asteroid of justice and innocence.",
  Ceres: "The asteroid of nurture and harvest.",
  Chiron: "The wounded healer, between Saturn and Uranus.",
  Eris: "The dwarf planet whose discovery prompted the definition of a planet.",
  Gonggong:
    "The dwarf planet of the outer solar system, named for a water god.",
  Haumea: "The fast-spinning dwarf planet, ringed and with two moons.",
  Hebe: "The asteroid of youth and renewal.",
  Hygiea: "The asteroid of health and well-being.",
  Ixion: "The plutino, a counterpart to Pluto in its resonance with Neptune.",
  Juno: "The asteroid of partnership and commitment.",
  Jupiter: "The planet of growth and good fortune.",
  Lilith: "The Moon's far point, the black moon.",
  "Lunar Apogee": "The point where the Moon is farthest from the Earth.",
  Makemake: "The dwarf planet of the cold outer belt, named for a creator god.",
  Mars: "The planet of drive and conflict.",
  Mercury: "The planet of mind and messages.",
  Moon: "The Earth's satellite, ruling mood and rhythm.",
  Neptune: "The planet of dreams and dissolution.",
  Nessus: "The centaur of Greek myth, slain by Heracles.",
  "North Lunar Node": "Where the Moon crosses the ecliptic heading north.",
  Orcus: "The plutino, a dark counterpart to Pluto.",
  Pallas: "The asteroid of strategy and wisdom.",
  Pholus: "The reddish centaur between Saturn and Uranus.",
  Pluto: "The dwarf planet of transformation.",
  Quaoar:
    "The trans-Neptunian dwarf planet, named for a Tongva creation deity.",
  Saturn: "The planet of structure and limits.",
  Sedna:
    "The distant object that never nears the Sun, the far reach of the solar system.",
  Sun: "The star at the center, ruling identity and vitality.",
  Typhon: "The centaur, named for the monster of Greek myth.",
  Uranus: "The planet of change and surprise.",
  Venus: "The planet of love and value.",
  Vesta: "The asteroid of devotion and focus.",
};

/** What each point is, beyond the planets' orbital points. */
export const POINT_NOTES: Readonly<Record<string, string>> = {
  "Andromeda Galaxy": "The nearest large galaxy, M31, in Andromeda.",
  "Cmb Dipole Apex":
    "The direction of our motion against the cosmic microwave background.",
  "Crab Nebula": "The supernova remnant M1 in Taurus, seen in 1054.",
  "Dipole Repeller":
    "The void that large-scale flows move away from, opposite the Great Attractor.",
  "Earth Aphelion": "The Earth's farthest point from the Sun, seen from Earth.",
  "Earth Perihelion": "The Earth's nearest point to the Sun, seen from Earth.",
  "Galactic Center":
    "Sagittarius A*, the black hole at the heart of the Galaxy.",
  "Galactic North Pole":
    "The north pole of the Milky Way's plane, in Coma Berenices.",
  "Great Attractor":
    "The gravitational anomaly in Norma that pulls the Local Group.",
  "Interpolated Lunar Apogee":
    "The Moon's far point as a smoothed curve through the true apogees.",
  "Interpolated Lunar Perigee":
    "The Moon's near point as a smoothed curve through the true perigees.",
  "Lunar Perigee": "The point where the Moon is nearest the Earth.",
  "Mean Lunar Node": "The Moon's node, averaged over its wobble.",
  "Orion Nebula": "The stellar nursery M42 in Orion's sword.",
  Pleiades: "The Seven Sisters, the open cluster M45 in Taurus.",
  "Shapley Attractor":
    "The supercluster in Centaurus that the Great Attractor flows toward.",
  "Solar Apex": "The direction in Hercules the Sun travels among nearby stars.",
  "South Lunar Node": "Where the Moon crosses the ecliptic heading south.",
  "Supergalactic Center":
    "Virgo's M87, near the heart of the local supercluster.",
};

/** What each kind of planetary orbital point is, for a planet. */
export const ORBITAL_POINT_NOTES: Readonly<
  Record<OrbitalPointKind, (planet: string) => string>
> = {
  aphelion: (planet) =>
    `Where ${planet} lies farthest from the Sun, seen from Earth.`,
  "empty focus": (planet) =>
    `The empty focus of ${planet}'s orbit, seen from Earth.`,
  "north node": (planet) =>
    `Where ${planet}'s orbit crosses the ecliptic heading north, seen from Earth.`,
  perihelion: (planet) =>
    `Where ${planet} comes nearest the Sun, seen from Earth.`,
  "south node": (planet) =>
    `Where ${planet}'s orbit crosses the ecliptic heading south, seen from Earth.`,
};

/** What each phase of a planet's cycle is. */
export const PHASE_NOTES: Readonly<Record<string, string>> = {
  "Eastern Brightest": "The planet shines brightest in the evening sky.",
  "Eastern Elongation": "The planet stands farthest east of the Sun.",
  "Evening Closing":
    "The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.",
  "Evening Rise": "The planet rises in the evening.",
  "Evening Set": "The planet sets in the evening.",
  "Evening Visibility": "The span the planet is seen in the evening.",
  "Evening Widening":
    "The span from rise to greatest elongation, as the planet widens from the Sun.",
  "Inferior Conjunction": "The planet passes between the Earth and the Sun.",
  "Morning Closing":
    "The span from greatest elongation to set, as the planet closes on the Sun.",
  "Morning Rise": "The planet rises in the morning.",
  "Morning Set": "The planet sets in the morning.",
  "Morning Visibility": "The span the planet is seen in the morning.",
  "Morning Widening":
    "The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.",
  "Solar Conjunction": "Mars passes behind the Sun, at its farthest.",
  "Solar Opposition":
    "Mars stands opposite the Sun, at its nearest and its brightest.",
  "Superior Conjunction": "The planet passes behind the Sun.",
  "Western Brightest": "The planet shines brightest in the morning sky.",
  "Western Elongation": "The planet stands farthest west of the Sun.",
};

/** What each synodic stage means, whichever planet it is of. */
export const STAGE_NOTES: Readonly<Record<string, string>> = {
  Brightest: "The planet shines at its brightest.",
  Closing:
    "The span the planet closes on the Sun, from greatest elongation or opposition to set.",
  Conjunction: "The planet lines up with the Sun, hidden in its glare.",
  Elongation: "The planet stands farthest from the Sun.",
  Opposition: "The planet is opposite the Sun.",
  "Rise and Set": "The planet rises or sets with the Sun's light.",
  Visibility: "The span the planet is seen at one end of the day.",
  Widening:
    "The span the planet widens from the Sun, from rise to greatest elongation or opposition.",
};

/** The roots every field sits under, in rank order, as name, icon and note. */
export const ROOT_ATTRIBUTES: readonly (readonly [string, string, string])[] = [
  [
    "Event",
    "calendar",
    "The event itself: its kind, how it unfolds and how long it lasts.",
  ],
  ["Body", "globe", "The bodies an event involves and their kinds."],
  ["Sign", "stars", "The signs of the zodiac and their qualities."],
  ["Aspect", "triangle", "Angles between bodies and the patterns they make."],
  ["Solar", "sun", "The Sun's year."],
  ["Lunar", "moon", "The Moon's month."],
  ["Terrestrial", "sunrise", "The days of the Sun and the Moon, and twilight."],
  ["Planetary", "orbit", "The planets' motions and their cycles with the Sun."],
  ["Eclipse", "eclipse", "Eclipses of the Sun and the Moon."],
];
