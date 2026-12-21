import type { SkyfieldNotableStar } from "./use-skyfield-focus.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Vertical field of view when focusing a celestial body. */
export const BODY_FOCUS_FIELD_OF_VIEW = 50;

/** Vertical field of view when focusing a constellation. */
export const CONSTELLATION_FOCUS_FIELD_OF_VIEW = 55;

/** Vertical field of view when focusing a zodiac sign. */
export const SIGN_FOCUS_FIELD_OF_VIEW = 65;

/** Vertical field of view when focusing an individual star. */
export const STAR_FOCUS_FIELD_OF_VIEW = 35;

/** Bright named stars visible in the skyfield dome (J2000 coordinates). */
export const SKYFIELD_NOTABLE_STARS: readonly SkyfieldNotableStar[] = [
  {
    constellation: "Canis Major",
    declinationDegrees: -16.716,
    magnitude: -1.46,
    name: "Sirius",
    rightAscensionHours: 6.7525,
    slug: "sirius",
  },
  {
    constellation: "Boötes",
    declinationDegrees: 19.182,
    magnitude: -0.05,
    name: "Arcturus",
    rightAscensionHours: 14.261,
    slug: "arcturus",
  },
  {
    constellation: "Lyra",
    declinationDegrees: 38.784,
    magnitude: 0.03,
    name: "Vega",
    rightAscensionHours: 18.6156,
    slug: "vega",
  },
  {
    constellation: "Auriga",
    declinationDegrees: 45.998,
    magnitude: 0.08,
    name: "Capella",
    rightAscensionHours: 5.2782,
    slug: "capella",
  },
  {
    constellation: "Orion",
    declinationDegrees: -8.202,
    magnitude: 0.13,
    name: "Rigel",
    rightAscensionHours: 5.2423,
    slug: "rigel",
  },
  {
    constellation: "Canis Minor",
    declinationDegrees: 5.225,
    magnitude: 0.34,
    name: "Procyon",
    rightAscensionHours: 7.655,
    slug: "procyon",
  },
  {
    constellation: "Orion",
    declinationDegrees: 7.407,
    magnitude: 0.42,
    name: "Betelgeuse",
    rightAscensionHours: 5.9195,
    slug: "betelgeuse",
  },
  {
    constellation: "Aquila",
    declinationDegrees: 8.868,
    magnitude: 0.76,
    name: "Altair",
    rightAscensionHours: 19.8464,
    slug: "altair",
  },
  {
    constellation: "Taurus",
    declinationDegrees: 16.509,
    magnitude: 0.86,
    name: "Aldebaran",
    rightAscensionHours: 4.5987,
    slug: "aldebaran",
  },
  {
    constellation: "Scorpius",
    declinationDegrees: -26.432,
    magnitude: 0.96,
    name: "Antares",
    rightAscensionHours: 16.4901,
    slug: "antares",
  },
  {
    constellation: "Virgo",
    declinationDegrees: -11.161,
    magnitude: 0.97,
    name: "Spica",
    rightAscensionHours: 13.4199,
    slug: "spica",
  },
  {
    constellation: "Gemini",
    declinationDegrees: 28.026,
    magnitude: 1.14,
    name: "Pollux",
    rightAscensionHours: 7.7553,
    slug: "pollux",
  },
  {
    constellation: "Piscis Austrinus",
    declinationDegrees: -29.622,
    magnitude: 1.16,
    name: "Fomalhaut",
    rightAscensionHours: 22.9608,
    slug: "fomalhaut",
  },
  {
    constellation: "Cygnus",
    declinationDegrees: 45.28,
    magnitude: 1.25,
    name: "Deneb",
    rightAscensionHours: 20.6905,
    slug: "deneb",
  },
  {
    constellation: "Leo",
    declinationDegrees: 11.967,
    magnitude: 1.35,
    name: "Regulus",
    rightAscensionHours: 10.1395,
    slug: "regulus",
  },
  {
    constellation: "Gemini",
    declinationDegrees: 31.888,
    magnitude: 1.58,
    name: "Castor",
    rightAscensionHours: 7.5767,
    slug: "castor",
  },
  {
    constellation: "Orion",
    declinationDegrees: 6.35,
    magnitude: 1.64,
    name: "Bellatrix",
    rightAscensionHours: 5.4189,
    slug: "bellatrix",
  },
  {
    constellation: "Ursa Major",
    declinationDegrees: 61.751,
    magnitude: 1.79,
    name: "Dubhe",
    rightAscensionHours: 11.0621,
    slug: "dubhe",
  },
  {
    constellation: "Ursa Minor",
    declinationDegrees: 89.264,
    magnitude: 1.98,
    name: "Polaris",
    rightAscensionHours: 2.5303,
    slug: "polaris",
  },
  {
    constellation: "Taurus",
    declinationDegrees: 24.105,
    magnitude: 2.87,
    name: "Alcyone",
    rightAscensionHours: 3.7914,
    slug: "alcyone",
  },
];
