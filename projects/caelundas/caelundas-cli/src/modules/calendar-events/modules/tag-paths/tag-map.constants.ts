// 🔐 Private Constants

import _ from "lodash";

import { bodyDisplayName } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.utilities";
import {
  lunarPhases,
  signs,
} from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  aspects,
  COMPOUND_ASPECT_BODIES,
  majorAspects,
  minorAspects,
  specialtyAspects,
} from "../../../perfective/modules/aspects/aspects.constants";
import { MINIMUM_STELLIUM_BODIES } from "../../../perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByStellium,
  symbolByTripleAspect,
} from "../../../perfective/modules/aspects/symbol-aspects.constants";
import { eclipseTypeLabelByType } from "../../../perfective/modules/eclipses/eclipses.constants";
import { SOLAR_INTERVAL_NAMES } from "../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import { DECAN_TAG_BY_DECAN } from "../../../perfective/modules/orbital-events/modules/ingresses/ingresses.constants";
import {
  symbolByMartianPhase,
  symbolByMercurianPhase,
  symbolByVenusianPhase,
} from "../../../perfective/symbol-perfective.constants";
import { TAG_ROOT, UNCLASSIFIED_RAW_TAGS } from "../tags/tags.constants";

import {
  HALF_NAME_BY_RAW_TAG,
  KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT,
  NATURE_AND_HARMONIC_BY_ASPECT,
  NATURE_AND_HARMONIC_BY_PATTERN,
} from "./tag-dimensions.constants";
import {
  bodyPaths,
  mapClasses,
  mapEach,
  mapNone,
  mapPlanetaryPhases,
  mergeTagMaps,
  natureAndHarmonicPaths,
  one,
  signPaths,
} from "./tag-map.functions";

import type { TagMap, TagPath } from "../tags/tags.types";

/** Every compound body's display name, the only focal bodies detectors tag. */
const FOCAL_BODY_NAMES = COMPOUND_ASPECT_BODIES.map((body) =>
  bodyDisplayName(body),
);

/** The largest stellium the detector names: one past the smallest per size. */
const MAXIMUM_STELLIUM_BODIES =
  MINIMUM_STELLIUM_BODIES + Object.keys(symbolByStellium).length - 1;

const SIMPLE_ASPECT: TagPath = [TAG_ROOT.aspect, "Simple"];
const COMPOUND_ASPECT: TagPath = [TAG_ROOT.aspect, "Compound"];

/** The annual solar cycle's points sit directly beneath the Yearly root. */
const ANNUAL_CYCLE: TagPath = [TAG_ROOT.yearly];

/** The Sun's distance from the Earth: its extremes and the spans between. */
const HELIOS: TagPath = [TAG_ROOT.yearly, "Helios"];

/** The class of simple aspect each simple aspect name belongs to. */
const ASPECT_CLASSES = [
  ["Major Aspect", majorAspects],
  ["Minor Aspect", minorAspects],
  ["Specialty Aspect", specialtyAspects],
] as const;

/** The lunar month's node, with its phases beneath it. */
const LUNAR_PHASE: TagPath = [TAG_ROOT.lunar, "Phase"];

/** The planets' apparent direction, with stations and retrograde spans beneath it. */
const DIRECTION: TagPath = [TAG_ROOT.planetary, "Direction"];

/** The twilight node, with its dawns, dusks and twilight spans beneath. */
const TWILIGHT: TagPath = [TAG_ROOT.daily, "Twilight"];

/** Names of every twilight event and span. */
const TWILIGHT_NAMES = [
  "Astronomical Dawn",
  "Astronomical Dusk",
  "Astronomical Twilight",
  "Civil Dawn",
  "Civil Dusk",
  "Nautical Dawn",
  "Nautical Dusk",
  "Nautical Twilight",
];

/** The daily cycles, with each point's raw tag and node. */
const DAILY_CYCLES = [
  [
    "Daily Lunar Cycle",
    [
      ["Moonrise", "Rise"],
      ["Moonset", "Set"],
      ["Lunar Zenith", "Zenith"],
      ["Lunar Nadir", "Nadir"],
      ["Moon Up", "Moon Up"],
      ["Moon Down", "Moon Down"],
    ],
  ],
  [
    "Daily Solar Cycle",
    [
      ["Sunrise", "Rise"],
      ["Sunset", "Set"],
      ["Solar Zenith", "Zenith"],
      ["Solar Nadir", "Nadir"],
    ],
  ],
] as const;

/** An aspect's phase: forming and dissolving bound its span, exact is the moment it peaks. */
const ASPECT_PHASE_TAG_MAP: TagMap = {
  Dissolving: one([TAG_ROOT.aspect, "Phase", "Dissolving"]),
  Forming: one([TAG_ROOT.aspect, "Phase", "Forming"]),
  Perfective: one([TAG_ROOT.aspect, "Phase", "Exact"]),
};

/** Simple aspects by class and name, with nature, harmonic, phase. */
const SIMPLE_ASPECT_TAG_MAP: TagMap = mergeTagMaps(
  ASPECT_PHASE_TAG_MAP,
  {
    "Simple Aspect": one(SIMPLE_ASPECT),
    ...mapClasses(SIMPLE_ASPECT, ASPECT_CLASSES),
  },
  Object.fromEntries(
    aspects.map((aspect): [string, readonly TagPath[]] => [
      _.startCase(aspect),
      natureAndHarmonicPaths(NATURE_AND_HARMONIC_BY_ASPECT[aspect]),
    ]),
  ),
);

/** Each compound class with the pattern names it holds. */
const COMPOUND_CLASS_ENTRIES = [
  ["Triple Aspect", Object.keys(symbolByTripleAspect)],
  ["Quadruple Aspect", Object.keys(symbolByQuadrupleAspect)],
  ["Quintuple Aspect", Object.keys(symbolByQuintupleAspect)],
  ["Sextuple Aspect", Object.keys(symbolBySextupleAspect)],
  [
    "Stellium",
    Array.from(
      { length: MAXIMUM_STELLIUM_BODIES - MINIMUM_STELLIUM_BODIES + 1 },
      (_value, index) => `${String(index + MINIMUM_STELLIUM_BODIES)}-body`,
    ),
  ],
] as const;

/** Compound aspects by class and name, with phase, nature, harmonic. */
const COMPOUND_ASPECT_TAG_MAP: TagMap = mergeTagMaps(
  ASPECT_PHASE_TAG_MAP,
  {
    "Compound Aspect": one(COMPOUND_ASPECT),
    ...mapClasses(COMPOUND_ASPECT, COMPOUND_CLASS_ENTRIES),
  },
  Object.fromEntries(
    Object.entries(NATURE_AND_HARMONIC_BY_PATTERN).map(
      ([pattern, natureAndHarmonic]): [string, readonly TagPath[]] => [
        pattern,
        natureAndHarmonicPaths(natureAndHarmonic),
      ],
    ),
  ),
);

/** The visibility spans every planet's paired rise and set events make. */
const VISIBILITY_PHASES = ["evening visibility", "morning visibility"];

/** The halves of an apparition Mercury and Venus make: widening, then closing. */
const ELONGATION_PHASES = [
  "evening closing",
  "evening widening",
  "morning closing",
  "morning widening",
];

/** The halves of Mars's apparition: widening to opposition, then closing. */
const MARTIAN_SPAN_PHASES = ["evening closing", "morning widening"];

/** Mercury, Venus, and Mars synodic events, by planet and phase. */
const PLANETARY_PHASE_TAG_MAPS: Readonly<Record<string, TagMap>> = {
  Martian: mapPlanetaryPhases({
    marker: "Martian",
    phases: [...Object.keys(symbolByMartianPhase), ...MARTIAN_SPAN_PHASES],
    planetPaths: bodyPaths("mars"),
  }),
  Mercurian: mapPlanetaryPhases({
    marker: "Mercurian",
    phases: [
      ...Object.keys(symbolByMercurianPhase),
      ...VISIBILITY_PHASES,
      ...ELONGATION_PHASES,
    ],
    planetPaths: bodyPaths("mercury"),
  }),
  Venusian: mapPlanetaryPhases({
    marker: "Venusian",
    phases: [
      ...Object.keys(symbolByVenusianPhase),
      ...VISIBILITY_PHASES,
      ...ELONGATION_PHASES,
    ],
    planetPaths: bodyPaths("venus"),
  }),
};

// 🔑 Public Constants

/** The class of compound aspect each compound pattern name belongs to. */
export const COMPOUND_CLASSES = COMPOUND_CLASS_ENTRIES;

/** The kinds of eclipse, as the eclipse detector tags them. */
export const ECLIPSE_TYPE_NAMES = Object.values(eclipseTypeLabelByType);

/** Raw tags with one meaning everywhere, such as bodies. */
export const SHARED_TAG_MAP: TagMap = {
  ...mapNone(UNCLASSIFIED_RAW_TAGS),
  ...Object.fromEntries(
    aspectBodies.map((body): [string, readonly TagPath[]] => [
      bodyDisplayName(body),
      bodyPaths(body),
    ]),
  ),
  ...Object.fromEntries(
    signs.map((sign): [string, readonly TagPath[]] => [
      _.startCase(sign),
      signPaths(sign),
    ]),
  ),
  ...mapEach(Object.values(DECAN_TAG_BY_DECAN), (name) => [
    TAG_ROOT.sign,
    "Transit",
    "Decan",
    name,
  ]),
  ...Object.fromEntries(
    Object.entries(HALF_NAME_BY_RAW_TAG).map(
      ([rawTag, name]): [string, readonly TagPath[]] => [
        rawTag,
        one([TAG_ROOT.sign, "Transit", "Half", name]),
      ],
    ),
  ),
  ...mapEach(
    FOCAL_BODY_NAMES.map((name) => `${name} Focal`),
    (name) => [...COMPOUND_ASPECT, "Focal Body", name],
  ),
  // Which sphere an event is in is its root's job now, not a tag's.
  ...mapNone(["Lunar", "Solar"]),
};

/** Raw tags whose meaning depends on event kind. */
export const CONTEXT_TAG_MAPS: Readonly<Record<string, TagMap>> = {
  ...PLANETARY_PHASE_TAG_MAPS,
  "Compound Aspect": COMPOUND_ASPECT_TAG_MAP,
  // A moment a span starts or ends on, or a station: stored, but left out of the built-in views.
  Boundary: {
    Boundary: one([TAG_ROOT.temporality, "Perfective", "Boundary"]),
  },
  // A station is the instant a planet turns, under Station by the direction it turns to.
  Direction: {
    ...mapNone(["Direction"]),
    Direct: one([...DIRECTION, "Station", "Prograde"]),
    Retrograde: one([...DIRECTION, "Station", "Retrograde"]),
  },
  Directs: {
    Directs: one([...DIRECTION, "Prograde"]),
  },
  Eclipse: {
    ...mapNone(["Eclipse", "Lunar", "Solar", ...ECLIPSE_TYPE_NAMES]),
    ...mapEach(["Geocentric", "Topocentric Visibility"], (name) => [
      TAG_ROOT.eclipse,
      "Frame",
      name.replace(/ Visibility$/u, ""),
    ]),
    ...mapEach(["Beginning", "Ending", "Maximum"], (name) => [
      TAG_ROOT.eclipse,
      "Phase",
      name,
    ]),
  },
  Ingress: mapNone(["Decan", "Ingress", "Peak"]),
  "Planetary Phase": mapEach(["Planetary Phase"], () => [
    TAG_ROOT.planetary,
    "Synodic",
  ]),
  Retrogrades: {
    Retrogrades: one([...DIRECTION, "Retrograde"]),
  },
  "Simple Aspect": SIMPLE_ASPECT_TAG_MAP,
  Twilight: {
    Twilight: one(TWILIGHT),
    ...mapEach(TWILIGHT_NAMES, (name) => [...TWILIGHT, name]),
    ...mapEach(["Daylight", "Night"], (name) => [
      TAG_ROOT.daily,
      "Solar",
      name,
    ]),
    ...mapNone(["Evening", "Morning"]),
  },
  ...Object.fromEntries(
    DAILY_CYCLES.map(([name, points]): [string, TagMap] => {
      const cycle: TagPath = [
        TAG_ROOT.daily,
        name.replace(/^Daily /u, "").replace(/ Cycle$/u, ""),
      ];
      return [
        name,
        {
          [name]: one(cycle),
          ...Object.fromEntries(
            points.map(([rawTag, point]): [string, readonly TagPath[]] => [
              rawTag,
              one([...cycle, point]),
            ]),
          ),
        },
      ];
    }),
  ),
  "Annual Solar Cycle": {
    "Annual Solar Cycle": [],
    ...mapEach(
      ["Advancing", "Aphelion", "Perihelion", "Retreating"],
      (name) => [...HELIOS, name],
    ),
    ...mapEach(["Autumn", "Spring", "Summer", "Winter"], (name) => [
      TAG_ROOT.yearly,
      "Season",
      name,
    ]),
    ...mapEach(SOLAR_INTERVAL_NAMES, (name) => [
      ...ANNUAL_CYCLE,
      "Interval",
      name,
    ]),
    ...Object.fromEntries(
      Object.entries(KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT).map(
        ([name, [kind, season]]): [string, readonly TagPath[]] => [
          name,
          [
            [...ANNUAL_CYCLE, ...kind, name],
            [TAG_ROOT.yearly, "Season", season],
          ],
        ],
      ),
    ),
  },
  "Lunar Apsides": {
    "Lunar Apsides": one([TAG_ROOT.lunar, "Apsides"]),
    ...mapEach(["Advancing", "Apogee", "Perigee", "Retreating"], (name) => [
      TAG_ROOT.lunar,
      "Apsides",
      name,
    ]),
  },
  "Monthly Lunar Cycle": {
    "Monthly Lunar Cycle": one(LUNAR_PHASE),
    ...mapEach(
      lunarPhases.map((phase) => _.startCase(phase)),
      (name) => [...LUNAR_PHASE, name],
    ),
  },
};
