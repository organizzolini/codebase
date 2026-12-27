import _ from "lodash";

import { EphemerisConstantsService } from "../../src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  lunarPhases,
  signs,
} from "../../src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  aspectPhases,
  COMPOUND_ASPECT_BODIES,
  declinationAspects,
  majorAspects,
  minorAspects,
  specialtyAspects,
} from "../../src/modules/perfective/modules/aspects/aspects.constants";
import {
  LARGEST_NAMED_STELLIUM,
  MINIMUM_STELLIUM_BODIES,
} from "../../src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByTripleAspect,
} from "../../src/modules/perfective/modules/aspects/symbol-aspects.constants";
import { eclipseTypeLabelByType } from "../../src/modules/perfective/modules/eclipses/eclipses.constants";
import {
  SOLAR_YEAR_POINTS,
  SOLAR_YEAR_SPANS,
} from "../../src/modules/perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import { ELONGATION_SIDES } from "../../src/modules/perfective/modules/orbital-events/modules/phases/phases.constants";
import {
  eclipsePhases,
  ingressBodies,
  retrogradeBodies,
} from "../../src/modules/perfective/perfective.constants";
import {
  symbolByInnerPlanetPhase,
  symbolByMartianPhase,
} from "../../src/modules/perfective/symbol-perfective.constants";

/** Tag sets one kind of detector emits, with the subtype and type of each. */
export type DetectorTags = readonly [
  subtype: string,
  type: string,
  tagSets: readonly (readonly string[])[],
];

const each = (base: readonly string[], values: readonly string[]): string[][] =>
  values.map((value) => [...base, _.startCase(value)]);

const ephemerisConstantsService = new EphemerisConstantsService();

const named = (bodies: readonly string[]): string[] =>
  bodies.map((body) => ephemerisConstantsService.bodyDisplayName(body));

const PHASES = aspectPhases.map((phase) => _.startCase(phase));

const solar = ["Annual Solar Cycle", "Solar", "Sun"];
const planetary = ["Planetary Phase"];

const patterns = (size: string, names: Readonly<object>): string[][] =>
  Object.keys(names).flatMap((name) =>
    each(["Compound Aspect", size, _.startCase(name)], PHASES),
  );

/** Every tag a detector puts on an event, one set for each thing it names. */
export const DETECTOR_TAGS: readonly DetectorTags[] = [
  [
    "Sign Transit",
    "Sign",
    [
      ...named(ingressBodies).flatMap((body) => each(["Ingress", body], signs)),
      ["Ingress", "Peak", "Mars", "Aries"],
      ...each(
        ["Ingress", "Decan", "Mars", "Aries"],
        ["First Decan", "Second Decan", "Third Decan"],
      ),
      ...each(["Ingress", "Peak", "Mars", "Aries"], ["Before", "After"]).map(
        (tags) => [...tags.slice(0, -1), `${tags.at(-1) ?? ""} Peak`],
      ),
    ],
  ],
  [
    "Simple Aspect",
    "Aspect",
    [
      ...each(["Simple Aspect", "Major Aspect"], majorAspects),
      ...each(["Simple Aspect", "Minor Aspect"], minorAspects),
      ...each(["Simple Aspect", "Specialty Aspect"], specialtyAspects),
      ...each(["Simple Aspect", "Declination Aspect"], declinationAspects),
      ...each(["Simple Aspect"], PHASES),
      ...named(aspectBodies).map((body) => ["Simple Aspect", body]),
    ],
  ],
  [
    "Compound Aspect",
    "Aspect",
    [
      ...patterns("Triple Aspect", symbolByTripleAspect),
      ...patterns("Quadruple Aspect", symbolByQuadrupleAspect),
      ...patterns("Quintuple Aspect", symbolByQuintupleAspect),
      ...patterns("Sextuple Aspect", symbolBySextupleAspect),
      ...each(
        ["Compound Aspect", "Stellium", "Forming"],
        _.range(MINIMUM_STELLIUM_BODIES, LARGEST_NAMED_STELLIUM + 1).map(
          (size) => `${String(size)} Body`,
        ),
      ),
      ...named(aspectBodies).map((body) => [
        "Compound Aspect",
        "Stellium",
        body,
      ]),
      ...named(COMPOUND_ASPECT_BODIES).map((body) => [
        "Compound Aspect",
        "Triple Aspect",
        `${body} Focal`,
      ]),
    ],
  ],
  [
    "Direction",
    "Planetary",
    named(retrogradeBodies).flatMap((body) => [
      ["Directs", body],
      ["Retrogrades", body],
      ["Direction", body, "Retrograde"],
      ["Direction", body, "Direct"],
    ]),
  ],
  [
    "Synodic Phase",
    "Planetary",
    [
      ...each(
        [...planetary, "Venusian"],
        Object.keys(symbolByInnerPlanetPhase),
      ),
      ...each(
        [...planetary, "Mercurian"],
        Object.keys(symbolByInnerPlanetPhase),
      ),
      ...each([...planetary, "Martian"], Object.keys(symbolByMartianPhase)),
      ...each(
        [...planetary, "Venusian"],
        ["Evening Visibility", "Morning Visibility"],
      ),
      ...["Venusian", "Mercurian"].flatMap((planet) =>
        ELONGATION_SIDES.flatMap(({ name }) =>
          each([...planetary, planet], [`${name} Widening`, `${name} Closing`]),
        ),
      ),
      ...each(
        [...planetary, "Martian"],
        ["Morning Widening", "Evening Closing"],
      ),
    ],
  ],
  [
    "Solar Year",
    "Solar",
    [
      ...SOLAR_YEAR_POINTS.map((point) => [...solar, point]),
      ...SOLAR_YEAR_SPANS.map(({ tags }) => [...solar, ...tags]),
    ],
  ],
  [
    "Solar Apsis",
    "Solar",
    ["Aphelion", "Perihelion", "Advancing", "Retreating"].map((name) => [
      ...solar,
      name,
    ]),
  ],
  [
    "Lunar Phase",
    "Lunar",
    each(["Monthly Lunar Cycle", "Lunar", "Moon"], lunarPhases),
  ],
  [
    "Lunar Apsis",
    "Lunar",
    ["Apogee", "Perigee", "Advancing", "Retreating"].map((name) => [
      "Lunar Apsides",
      "Lunar",
      "Moon",
      name,
    ]),
  ],
  [
    "Solar Day",
    "Terrestrial",
    [
      ...["Solar Nadir", "Solar Zenith", "Sunrise", "Sunset"].map((name) => [
        "Daily Solar Cycle",
        "Solar",
        "Sun",
        name,
      ]),
      ["Twilight", "Sun", "Daylight"],
      ["Twilight", "Sun", "Night"],
    ],
  ],
  [
    "Lunar Day",
    "Terrestrial",
    [
      "Lunar Nadir",
      "Lunar Zenith",
      "Moonrise",
      "Moonset",
      "Moon Down",
      "Moon Up",
    ].map((name) => ["Daily Lunar Cycle", "Lunar", "Moon", name]),
  ],
  [
    "Twilight",
    "Terrestrial",
    [
      "Astronomical Dawn",
      "Astronomical Dusk",
      "Astronomical Twilight",
      "Civil Dawn",
      "Civil Dusk",
      "Nautical Dawn",
      "Nautical Dusk",
      "Nautical Twilight",
    ].map((name) => ["Twilight", "Sun", name]),
  ],
  [
    "Eclipse",
    "Eclipse",
    ["Solar", "Lunar"].flatMap((body) =>
      ["Geocentric", "Topocentric Visibility"].flatMap((frame) =>
        [...Object.values(eclipseTypeLabelByType), ...eclipsePhases].map(
          (name) => ["Eclipse", "Sun", "Moon", body, frame, _.startCase(name)],
        ),
      ),
    ),
  ],
];
