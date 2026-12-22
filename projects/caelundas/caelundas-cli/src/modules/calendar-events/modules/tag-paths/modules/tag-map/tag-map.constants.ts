// 🔐 Private Constants

import {
  majorAspects,
  minorAspects,
  specialtyAspects,
} from "../../../../../perfective/modules/aspects/aspects.constants";
import { MINIMUM_STELLIUM_BODIES } from "../../../../../perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByStellium,
  symbolByTripleAspect,
} from "../../../../../perfective/modules/aspects/symbol-aspects.constants";
import { eclipseTypeLabelByType } from "../../../../../perfective/modules/eclipses/eclipses.constants";
import {
  symbolByMartianPhase,
  symbolByMercurianPhase,
  symbolByVenusianPhase,
} from "../../../../../perfective/symbol-perfective.constants";
import { TAG_ROOT } from "../../../tags/tags.constants";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { TagMap, TagPath } from "../../../tags/tags.types";

/** The largest stellium the detector names: one past the smallest per size. */
const MAXIMUM_STELLIUM_BODIES =
  MINIMUM_STELLIUM_BODIES + Object.keys(symbolByStellium).length - 1;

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

// 🔑 Public Constants

/** The simple aspects' node, with their classes beneath it. */
export const SIMPLE_ASPECT: TagPath = [TAG_ROOT.aspect, "Simple"];

/** The compound aspects' node, with their classes beneath it. */
export const COMPOUND_ASPECT: TagPath = [TAG_ROOT.aspect, "Compound"];

/** The Sun's distance from the Earth: its extremes and the spans between. */
export const HELIOS: TagPath = [TAG_ROOT.yearly, "Helios"];

/** The class of simple aspect each simple aspect name belongs to. */
export const ASPECT_CLASSES = [
  ["Major Aspect", majorAspects],
  ["Minor Aspect", minorAspects],
  ["Specialty Aspect", specialtyAspects],
] as const;

/** The lunar month's node, with its phases beneath it. */
export const LUNAR_PHASE: TagPath = [TAG_ROOT.lunar, "Phase"];

/** The planets' apparent direction, with stations and retrograde spans beneath it. */
export const DIRECTION: TagPath = [TAG_ROOT.planetary, "Direction"];

/** The twilight node, with its dawns, dusks and twilight spans beneath. */
export const TWILIGHT: TagPath = [TAG_ROOT.daily, "Twilight"];

/** Names of every twilight event and span. */
export const TWILIGHT_NAMES = [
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
export const DAILY_CYCLES = [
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
export const ASPECT_PHASE_TAG_MAP: TagMap = {
  Dissolving: [[TAG_ROOT.aspect, "Phase", "Dissolving"]],
  Forming: [[TAG_ROOT.aspect, "Phase", "Forming"]],
  Perfective: [[TAG_ROOT.aspect, "Phase", "Exact"]],
};

/** Each compound class with the pattern names it holds. */
export const COMPOUND_CLASSES = [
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

/** The planets whose phase events are tagged, with their cycle markers. */
export const PLANETARY_PHASE_CYCLES: readonly {
  marker: string;
  phases: readonly string[];
  planet: Body;
}[] = [
  {
    marker: "Martian",
    phases: [...Object.keys(symbolByMartianPhase), ...MARTIAN_SPAN_PHASES],
    planet: "mars",
  },
  {
    marker: "Mercurian",
    phases: [
      ...Object.keys(symbolByMercurianPhase),
      ...VISIBILITY_PHASES,
      ...ELONGATION_PHASES,
    ],
    planet: "mercury",
  },
  {
    marker: "Venusian",
    phases: [
      ...Object.keys(symbolByVenusianPhase),
      ...VISIBILITY_PHASES,
      ...ELONGATION_PHASES,
    ],
    planet: "venus",
  },
];

/** The kinds of eclipse, as the eclipse detector tags them. */
export const ECLIPSE_TYPE_NAMES = Object.values(eclipseTypeLabelByType);
