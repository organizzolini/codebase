import type { ViewDefinition, ViewTagsReference } from "./view-strip.types";

// 🔐 Private Constants

/** The twelve signs in order beneath Zodiac, which Signs groups by. */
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

/** Every body beneath its class, in rank order, one group each. */
const BODIES: readonly string[] = [
  "Luminary / Sun",
  "Luminary / Moon",
  "Planet / Mercury",
  "Planet / Venus",
  "Planet / Mars",
  "Planet / Jupiter",
  "Planet / Saturn",
  "Planet / Uranus",
  "Planet / Neptune",
  "Planet / Pluto",
  "Asteroid / Ceres",
  "Asteroid / Pallas",
  "Asteroid / Juno",
  "Asteroid / Vesta",
  "Asteroid / Chiron",
  "Point / Lilith",
  "Point / North Lunar Node",
  "Point / South Lunar Node",
  "Point / Lunar Apogee",
  "Point / Lunar Perigee",
];

/** The kinds of aspect pattern the aspect views group by. */
const ASPECT_KINDS: readonly string[] = [
  "Simple / Major",
  "Simple / Minor",
  "Simple / Specialty",
  "Compound / Triple",
  "Compound / Quadruple",
  "Compound / Quintuple",
  "Compound / Sextuple",
  "Compound / Stellium",
];

/** Each planet's synodic stages, in the order its cycle runs. */
const SYNODIC_STAGES: readonly string[] = [
  "Mercurian",
  "Venusian",
  "Martian",
].flatMap((cycle) =>
  [
    "Conjunction",
    "Rise and set",
    "Visibility",
    "Widening",
    "Elongation",
    "Brightest",
    "Opposition",
    "Closing",
  ].map((stage) => `Synodic / ${cycle} / ${stage}`),
);

/** Every aspect pattern, simple and compound. */
const ASPECTS: ViewTagsReference = {
  paths: ["Simple", "Compound"],
  root: "Aspect",
};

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

/** The view a link with no filter, group or sort opens on. */
export const OPENING_VIEW_ID = "signs";

/** The icon of the facet while the link matches no view. */
export const CUSTOM_VIEW_ICON = "pencil-ruler";

/** The views, in menu order. */
export const VIEWS: readonly ViewDefinition[] = [
  {
    description:
      "Every aspect pattern, major, minor, specialty and compound, by kind and then by pattern.",
    filter: [ASPECTS],
    group: [
      { paths: ASPECT_KINDS, root: "Aspect" },
      { leaves: true, paths: ASPECT_KINDS, root: "Aspect" },
    ],
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Aspect" }],
  },
  {
    description: "Every aspect pattern, under each body it involves.",
    filter: [ASPECTS],
    group: [
      { paths: BODIES, root: "Body" },
      { leaves: true, paths: ASPECT_KINDS, root: "Aspect" },
    ],
    icon: "orbit",
    id: "aspects-by-body",
    name: "Aspects by Body",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Body" }, { root: "Aspect" }],
  },
  {
    description: "Which sign each body is in: its whole stay there.",
    filter: [{ paths: ["Transit / Full"], root: "Sign" }],
    group: [
      { paths: SIGNS, root: "Sign" },
      { paths: BODIES, root: "Body" },
    ],
    icon: "stars",
    id: "signs",
    name: "Signs",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Sign" }, { root: "Body" }],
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
    description:
      "The Sun's year: solstices, equinoxes, the points between them, its apsides and the seasons.",
    filter: [
      {
        paths: [
          "Quarters",
          "Eighths",
          "Hexadecan",
          "Interval",
          "Helios",
          "Season",
        ],
        root: "Yearly",
      },
    ],
    group: [{ root: "Yearly" }],
    icon: "sun",
    id: "solar",
    name: "Solar",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Yearly" }],
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    filter: [{ paths: ["Solar", "Lunar", "Twilight"], root: "Daily" }],
    group: [{ root: "Daily" }],
    icon: "sunrise",
    id: "terrestrial",
    name: "Terrestrial",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Daily" }],
  },
  {
    description:
      "The Moon's month: its eight phases, and its perigee and apogee.",
    filter: [{ paths: ["Phase", "Apsides"], root: "Lunar" }],
    group: [{ root: "Lunar" }],
    icon: "moon",
    id: "lunar",
    name: "Lunar",
    omit: [WITHOUT_BOUNDARIES],
    sort: [{ root: "Lunar" }],
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by stage: rise and set, visibility, elongation, brightest.",
    filter: [{ paths: ["Synodic"], root: "Planetary" }],
    group: [
      { path: "Synodic", root: "Planetary" },
      { paths: SYNODIC_STAGES, root: "Planetary" },
    ],
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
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
