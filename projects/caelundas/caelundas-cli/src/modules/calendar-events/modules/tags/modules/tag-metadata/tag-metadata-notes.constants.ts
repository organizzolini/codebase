// 🔐 Private Constants

import { signs } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { SOLAR_INTERVAL_NAMES } from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import {
  ELEMENT_BY_SIGN,
  MODALITY_BY_SIGN,
  SYNODIC_STAGE_BY_PHASE,
} from "../../../tag-paths/tag-dimensions.constants";
import { tagSlugPath } from "../../tags.utilities";

import type {
  OrbitalPointKind,
  Sign,
} from "../../../../../ephemeris/ephemeris.types";
import type { PointSubgroup } from "../../tags.types";

/** The animal or figure each sign is drawn as, by sign. */
const SIGN_FIGURES: Readonly<Record<Sign, string>> = {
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

/** The modality of each sign, by sign. */
const MODALITIES: Readonly<Record<Sign, string>> = MODALITY_BY_SIGN;

/** What each aspect is, named by its angle. */
const ASPECT_NOTES: Readonly<Record<string, string>> = {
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
const PATTERN_NOTES: Readonly<Record<string, string>> = {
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
const HARMONIC_NOTES: readonly (readonly [string, string])[] = [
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
const BODY_NOTES: Readonly<Record<string, string>> = {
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
const POINT_NOTES: Readonly<Record<string, string>> = {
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
const PHASE_NOTES: Readonly<Record<string, string>> = {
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
const STAGE_NOTES: Readonly<Record<string, string>> = {
  Brightest: "The planet shines at its brightest.",
  Closing:
    "The span the planet closes on the Sun, from greatest elongation or opposition to set.",
  Conjunction: "The planet lines up with the Sun, hidden in its glare.",
  Elongation: "The planet stands farthest from the Sun.",
  Opposition: "The planet is opposite the Sun.",
  "Rise and set": "The planet rises or sets with the Sun's light.",
  Visibility: "The span the planet is seen at one end of the day.",
  Widening:
    "The span the planet widens from the Sun, from rise to greatest elongation or opposition.",
};

const HEXADECAN_SIXTEENTHS: Readonly<Record<string, number>> = {
  Eleventh: 11,
  Fifteenth: 15,
  Fifth: 5,
  First: 1,
  Ninth: 9,
  Seventh: 7,
  Third: 3,
  Thirteenth: 13,
};

/** Notes by slug path, for nodes that are not generated. */
const PATH_NOTES: Readonly<Record<string, string>> = {
  aspect_simple_declination_contraparallel:
    "Declinations equal and opposite: acts like an opposition.",
  aspect_simple_declination_parallel:
    "Equal declinations: acts like a conjunction.",
  daily_solar_daylight: "The Sun is above the horizon.",
  daily_solar_night: "The Sun is more than 18° below the horizon.",
  "daily_twilight_astronomical-dawn":
    "The Sun is 18° below the horizon, rising: the sky begins to lighten.",
  "daily_twilight_astronomical-dusk":
    "The Sun is 18° below the horizon, setting: the sky is fully dark.",
  "daily_twilight_astronomical-twilight":
    "The span between 18° and 12° below the horizon.",
  "daily_twilight_civil-dawn":
    "The Sun is 6° below the horizon, rising: light enough to see outdoors.",
  "daily_twilight_civil-dusk":
    "The Sun is 6° below the horizon, setting: lights are needed outdoors.",
  "daily_twilight_nautical-dawn":
    "The Sun is 12° below the horizon, rising: the horizon shows at sea.",
  "daily_twilight_nautical-dusk":
    "The Sun is 12° below the horizon, setting: the sea horizon fades.",
  "daily_twilight_nautical-twilight":
    "The span between 12° and 6° below the horizon.",
  eclipse_lunar_partial: "Only part of the Moon enters the Earth's shadow.",
  eclipse_lunar_penumbral:
    "The Moon passes through the outer edge of the Earth's shadow.",
  eclipse_lunar_total: "The whole Moon enters the Earth's shadow.",
  eclipse_phase_beginning: "The eclipse begins.",
  eclipse_phase_ending: "The eclipse ends.",
  eclipse_phase_maximum: "The eclipse is at its greatest.",
  eclipse_solar_annular:
    "The Moon is too far to cover the Sun, leaving a ring.",
  eclipse_solar_hybrid:
    "The eclipse shifts between annular and total along its path.",
  eclipse_solar_partial: "The Moon covers only part of the Sun.",
  eclipse_solar_total: "The Moon covers the whole Sun.",
  lunar_apsides_advancing: "The Moon is drawing nearer the Earth.",
  lunar_apsides_retreating: "The Moon is drawing farther from the Earth.",
  "lunar_phase_first-quarter": "Half the Moon is lit, waxing.",
  lunar_phase_full: "The whole face of the Moon is lit.",
  "lunar_phase_last-quarter": "Half the Moon is lit, waning.",
  lunar_phase_new: "The Moon is between the Earth and the Sun, dark.",
  "lunar_phase_waning-crescent": "A thin crescent, shrinking to new.",
  "lunar_phase_waning-gibbous": "More than half lit, shrinking from full.",
  "lunar_phase_waxing-crescent": "A thin crescent, growing from new.",
  "lunar_phase_waxing-gibbous": "More than half lit, growing to full.",
  planetary_synodic_martian: "Mars's cycle of visibility with the Sun.",
  planetary_synodic_mercurian: "Mercury's cycle of visibility with the Sun.",
  planetary_synodic_venusian: "Venus's cycle of visibility with the Sun.",
  sign_dignity_detriment: "The planet sits opposite its home sign: weak.",
  sign_dignity_domicile: "The planet sits in its home sign: strong.",
  sign_dignity_exaltation: "The planet sits in the sign where it is honored.",
  sign_dignity_fall: "The planet sits opposite its exaltation: lowered.",
  sign_dignity_peregrine:
    "The planet holds no dignity or debility in the sign.",
  "sign_transit_decan_first-decan": "The first ten degrees of a sign.",
  "sign_transit_decan_second-decan": "The middle ten degrees of a sign.",
  "sign_transit_decan_third-decan": "The last ten degrees of a sign.",
  "sign_transit_half_first-half": "The first fifteen degrees of a sign.",
  "sign_transit_half_second-half": "The last fifteen degrees of a sign.",
  sign_zodiac_modality_cardinal:
    "Signs that start a season: Aries, Cancer, Libra, Capricorn.",
  sign_zodiac_modality_fixed:
    "Signs in the middle of a season: Taurus, Leo, Scorpio, Aquarius.",
  sign_zodiac_modality_mutable:
    "Signs that end a season: Gemini, Virgo, Sagittarius, Pisces.",
  sign_zodiac_polarity_negative: "Earth and water signs: receptive.",
  sign_zodiac_polarity_positive: "Fire and air signs: outward.",
  yearly_eighths_beltane:
    "Midway from the spring equinox to the summer solstice.",
  yearly_eighths_imbolc:
    "Midway from the winter solstice to the spring equinox.",
  yearly_eighths_lammas:
    "Midway from the summer solstice to the autumn equinox.",
  yearly_eighths_samhain:
    "Midway from the autumn equinox to the winter solstice.",
  yearly_helios_advancing: "The Sun's days are growing longer.",
  yearly_helios_aphelion: "The Earth is farthest from the Sun.",
  yearly_helios_perihelion: "The Earth is nearest the Sun.",
  yearly_helios_retreating: "The Sun's days are growing shorter.",
  yearly_light_brightening: "Days are growing longer.",
  yearly_light_brighter: "Days are longer than nights.",
  yearly_light_darkening: "Days are growing shorter.",
  yearly_light_darker: "Nights are longer than days.",
  "yearly_quarters_equinox_autumnal-equinox":
    "Day and night are equal, as the year turns toward winter.",
  "yearly_quarters_equinox_vernal-equinox":
    "Day and night are equal, as the year turns toward summer.",
  "yearly_quarters_solstice_summer-solstice": "The longest day of the year.",
  "yearly_quarters_solstice_winter-solstice": "The shortest day of the year.",
  yearly_season_autumn:
    "The season from the autumn equinox to the winter solstice.",
  yearly_season_spring:
    "The season from the spring equinox to the summer solstice.",
  yearly_season_summer:
    "The season from the summer solstice to the autumn equinox.",
  yearly_season_winter:
    "The season from the winter solstice to the spring equinox.",
  "yearly_wheel_beltane-to-litha":
    "From the midpoint of spring to the summer solstice.",
  "yearly_wheel_imbolc-to-ostara":
    "From the midpoint of winter to the spring equinox.",
  "yearly_wheel_lammas-to-mabon":
    "From the midpoint of summer to the autumn equinox.",
  "yearly_wheel_litha-to-lammas":
    "From the summer solstice to the midpoint of summer.",
  "yearly_wheel_mabon-to-samhain":
    "From the autumn equinox to the midpoint of autumn.",
  "yearly_wheel_ostara-to-beltane":
    "From the spring equinox to the midpoint of spring.",
  "yearly_wheel_samhain-to-yule":
    "From the midpoint of autumn to the winter solstice.",
  "yearly_wheel_yule-to-imbolc":
    "From the winter solstice to the midpoint of winter.",
};

// 🔑 Public Constants

/** The icon slug and note of each subgroup of `body_point`. */
export const POINT_SUBGROUP_METADATA: Record<
  PointSubgroup,
  readonly [icon: string, note: string]
> = {
  "Deep Sky": ["sparkles", "Fixed places in the deep sky, precessed to date."],
  Lunar: [
    "moon-star",
    "Points of the Moon's orbit, mean, true and osculating.",
  ],
  "Planetary Apsis": [
    "orbit",
    "Where each planet comes nearest the Sun and lies farthest from it.",
  ],
  "Planetary Focus": ["focus", "The empty focus of each planet's orbit."],
  "Planetary Node": [
    "waypoints",
    "Where each planet's orbit crosses the ecliptic.",
  ],
  "Solar Apsis": [
    "sun",
    "Where the Earth comes nearest the Sun and lies farthest.",
  ],
};

/** A leaf's note when it has no metadata entry, by slug path. */
export const TAG_NOTES: Readonly<Record<string, string>> = {
  ...PATH_NOTES,
  ...Object.fromEntries(
    Object.entries(ASPECT_NOTES).flatMap(([name, note]) =>
      ["Major", "Minor", "Specialty"].map(
        (kind) =>
          [tagSlugPath(["Aspect", "Simple", kind, name]), note] as const,
      ),
    ),
  ),
  ...Object.fromEntries(
    Object.entries(PATTERN_NOTES).flatMap(([name, note]) =>
      ["Triple", "Quadruple", "Quintuple", "Sextuple"].map(
        (kind) =>
          [tagSlugPath(["Aspect", "Compound", kind, name]), note] as const,
      ),
    ),
  ),
  ...Object.fromEntries(
    Object.entries(HEXADECAN_SIXTEENTHS).map(
      ([name, sixteenths]) =>
        [
          tagSlugPath(["Yearly", "Hexadecan", `${name} Hexadecan`]),
          `The point ${String(sixteenths)}/16 of the way round the year.`,
        ] as const,
    ),
  ),
  ...Object.fromEntries(
    SOLAR_INTERVAL_NAMES.map(
      (name) =>
        [
          tagSlugPath(["Yearly", "Interval", name]),
          name.startsWith("Post-")
            ? `From ${name.slice(5)} to the hexadecan after it.`
            : `From the hexadecan before ${name.slice(4)} to it.`,
        ] as const,
    ),
  ),
  ...Object.fromEntries(
    HARMONIC_NOTES.map(
      ([ordinal, note], index) =>
        [
          tagSlugPath(["Aspect", "Harmonic", `Harmonic ${String(index + 1)}`]),
          `The aspects of the ${ordinal} harmonic: ${note}.`,
        ] as const,
    ),
  ),
  ...Object.fromEntries(
    Array.from(
      { length: 12 },
      (_value, index) =>
        [
          tagSlugPath([
            "Aspect",
            "Compound",
            "Stellium",
            `${String(index + 3)} Body`,
          ]),
          `${String(index + 3)} bodies bunched together in one place.`,
        ] as const,
    ),
  ),
  ...Object.fromEntries(
    Object.entries(BODY_NOTES).flatMap(([name, note]) => [
      [
        tagSlugPath(["Aspect", "Compound", "Focal Body", `${name} Focal`]),
        `The pattern points at ${name}.`,
      ] as const,
      ...[
        ["Asteroid"],
        ["Luminary"],
        ["Planet", "Inner", "Personal"],
        ["Planet", "Inner", "Social"],
        ["Planet", "Outer"],
        ["Point"],
      ].map(
        (bodyClass) =>
          [tagSlugPath(["Body", ...bodyClass, name]), note] as const,
      ),
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(POINT_NOTES).map(
      ([name, note]) => [tagSlugPath(["Body", "Point", name]), note] as const,
    ),
  ),
  ...Object.fromEntries(
    Object.entries(STAGE_NOTES).map(
      ([stage, note]) =>
        [tagSlugPath(["Planetary", "Synodic", stage]), note] as const,
    ),
  ),
  // A phase named like its stage is that stage, so its own note replaces the stage's.
  ...Object.fromEntries(
    Object.entries(PHASE_NOTES).map(([phase, note]) => {
      const stage = SYNODIC_STAGE_BY_PHASE[phase.toLowerCase()] ?? phase;
      const stagePath = ["Planetary", "Synodic", stage];
      return [
        tagSlugPath(phase === stage ? stagePath : [...stagePath, phase]),
        note,
      ] as const;
    }),
  ),
  ...Object.fromEntries(
    signs.map((sign) => {
      const name = `${sign.charAt(0).toUpperCase()}${sign.slice(1)}`;
      return [
        tagSlugPath(["Sign", "Zodiac", name]),
        `The sign of ${SIGN_FIGURES[sign]}, a ${MODALITIES[sign].toLowerCase()} ${ELEMENT_BY_SIGN[sign].toLowerCase()} sign.`,
      ] as const;
    }),
  ),
};
