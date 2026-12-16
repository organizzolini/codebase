import type { ViewDefinition, ViewTagsReference } from "./view-strip.types";

// 🔐 Private Constants

/** The twelve signs in order beneath Zodiac, which Body Signs keeps. */
const SIGNS: readonly string[] = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
].map((sign) => `Zodiac / ${sign}`);

/** Boundary moments and stations, which the spans show instead. */
const WITHOUT_BOUNDARIES: ViewTagsReference = {
  paths: ["Perfective / Boundary"],
  root: "Temporality",
};

// 🔑 Public Constants

export const TITLE = "View";

/** What the view search asks for. */
export const SEARCH_PLACEHOLDER = "Search views...";

export const ALL_EVENTS_ID = "all-events";

export const CUSTOM_ID = "custom";

/** The icon of the facet while the link matches no view. */
export const CUSTOM_VIEW_ICON = "pencil-ruler";

/** The views, in menu order. */
export const VIEWS: readonly ViewDefinition[] = [
  {
    description: "Which sign each body is in: its whole stay there.",
    filter: [{ paths: ["Transit / Full"], root: "Sign" }],
    group: [{ paths: SIGNS, root: "Sign" }, { root: "Body" }],
    icon: "stars",
    id: "body-signs",
    name: "Body Signs",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Sign" }, { root: "Body" }],
  },
  {
    description:
      "Conjunctions, sextiles, squares, trines and oppositions, by kind.",
    filter: [{ paths: ["Simple / Major"], root: "Aspect" }],
    group: [{ path: "Simple / Major", root: "Aspect" }],
    icon: "triangle",
    id: "major-aspects",
    name: "Major Aspects",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ path: "Simple / Major", root: "Aspect" }],
  },
  {
    description:
      "The retrograde and direct periods of each planet, without the stations that bound them.",
    filter: [{ paths: ["Direction"], root: "Planetary" }],
    group: [{ path: "Direction", root: "Planetary" }],
    icon: "undo-2",
    id: "retrogrades",
    name: "Retrogrades",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ path: "Direction", root: "Planetary" }],
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    filter: [{ paths: ["Solar", "Lunar", "Twilight"], root: "Daily" }],
    group: [{ root: "Daily" }],
    icon: "sunrise",
    id: "daily-cycles",
    name: "Daily Cycles",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Daily" }],
  },
  {
    description: "The eight phases of the Moon, new to waning crescent.",
    filter: [{ paths: ["Phase"], root: "Lunar" }],
    group: [{ path: "Phase", root: "Lunar" }],
    icon: "moon",
    id: "lunar-phases",
    name: "Lunar Phases",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ path: "Phase", root: "Lunar" }],
  },
  {
    description:
      "The planets' synodic cycles and stages: elongations, brightest, visibility.",
    filter: [{ paths: ["Synodic", "Synodic Stage"], root: "Planetary" }],
    group: [{ root: "Planetary" }],
    icon: "refresh-cw",
    id: "planetary-cycles",
    name: "Planetary Cycles",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Planetary" }],
  },
  {
    description: "Solar and lunar eclipses, by kind, frame and phase.",
    filter: [{ paths: ["Solar", "Lunar"], root: "Eclipse" }],
    group: [{ root: "Eclipse" }],
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Eclipse" }],
  },
  {
    description: "Every event, with the default grouping and sort.",
    filter: [],
    group: [],
    icon: "layers",
    id: ALL_EVENTS_ID,
    name: "All Events",
    sort: [],
  },
];

/**
 * The view opened when the link names no filter.
 */
export const DEFAULT_VIEW_ID = "highlights";
