import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  lunarPhases,
  signs,
} from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  aspects,
  COMPOUND_ASPECT_BODIES,
  declinationAspects,
  majorAspects,
  minorAspects,
} from "../../../../../perfective/modules/aspects/aspects.constants";
import { MINIMUM_STELLIUM_BODIES } from "../../../../../perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByStellium,
  symbolByTripleAspect,
} from "../../../../../perfective/modules/aspects/symbol-aspects.constants";
import {
  SOLAR_INTERVAL_NAMES,
  SOLAR_LIGHT_NAMES,
  SOLAR_WHEEL_NAMES,
} from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import {
  symbolByInnerPlanetPhase,
  symbolByMartianPhase,
} from "../../../../../perfective/symbol-perfective.constants";
import {
  BODY_TYPE_BY_BODY,
  DIVISION_AND_SEASON_BY_SOLAR_CYCLE_POINT,
  ELEMENT_BY_SIGN,
  MODALITY_BY_SIGN,
  NAME_BY_RAW_TAG,
  NATURE_AND_HARMONIC_BY_ASPECT,
  NATURE_AND_HARMONIC_BY_PATTERN,
  NATURE_BY_DECLINATION_ASPECT,
  POLARITY_BY_ELEMENT,
  POLARITY_BY_PLANET,
} from "../../attribute-values.constants";

import {
  CONTEXT_ATTRIBUTE_MAPS,
  EARTH_PATHS,
  SHARED_ATTRIBUTE_MAP,
} from "./attribute-map.constants";

import type { Body, Sign } from "../../../../../ephemeris/ephemeris.types";
import type {
  AttributeMap,
  AttributePath,
} from "../../../attributes/attributes.types";

/**
 * Maps each raw tag to the attributes it stands for.
 */
@Injectable()
export class AttributeMapService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.sharedAttributeMap = this.buildSharedAttributeMap();
    this.contextAttributeMaps = {
      ...CONTEXT_ATTRIBUTE_MAPS,
      ...this.buildPlanetaryCycleAttributeMaps(),
      "Annual Solar Cycle": this.buildSolarYearAttributeMap(),
      "Compound Aspect": this.buildCompoundAspectAttributeMap(),
      "Monthly Lunar Cycle": this.buildLunarPhaseAttributeMap(),
      "Simple Aspect": this.buildSimpleAspectAttributeMap(),
    };
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Raw tags whose meaning depends on event kind, by the raw tag naming that kind. */
  public readonly contextAttributeMaps: Readonly<Record<string, AttributeMap>>;

  /** Raw tags with one meaning everywhere, the bodies among them. */
  public readonly sharedAttributeMap: AttributeMap;

  // 🔏 Private Methods

  /** An aspect stage, which the raw `Perfective` names Exact. */
  private aspectStages(): AttributeMap {
    return {
      Dissolving: [["Aspect Stage", "Dissolving"]],
      Forming: [["Aspect Stage", "Forming"]],
      Perfective: [["Aspect Stage", "Exact"]],
    };
  }

  /** The type of a simple aspect, the one its class names. */
  private aspectType(aspect: string): string {
    if ((majorAspects as readonly string[]).includes(aspect)) {
      return "Major";
    }

    return (minorAspects as readonly string[]).includes(aspect)
      ? "Minor"
      : "Specialty";
  }

  /** A simple or declination aspect's name, type, nature and harmonic. */
  private aspectValues(
    aspect: string,
    type: string,
    natureAndHarmonic: AttributePath[],
  ): [string, AttributePath[]] {
    const rawTag = _.startCase(aspect);

    return [
      rawTag,
      [
        ["Simple Aspect", NAME_BY_RAW_TAG[rawTag] ?? rawTag],
        ["Aspect Type", type],
        ...natureAndHarmonic,
      ],
    ];
  }

  /** Each compound pattern's name, nature and harmonic; its class gives its size. */
  private buildCompoundAspectAttributeMap(): AttributeMap {
    const classes = [
      ["Triple Aspect", symbolByTripleAspect, 3],
      ["Quadruple Aspect", symbolByQuadrupleAspect, 4],
      ["Quintuple Aspect", symbolByQuintupleAspect, 5],
      ["Sextuple Aspect", symbolBySextupleAspect, 6],
    ] as const;
    const stelliumSizes = Object.keys(symbolByStellium).map(
      (_key, index) => index + MINIMUM_STELLIUM_BODIES,
    );
    const patterns = [
      "Stellium",
      ...classes.flatMap(([, names]) =>
        Object.keys(names).map((name) => _.startCase(name)),
      ),
    ];

    return {
      "Compound Aspect": [
        ["Event Type", "Aspect"],
        ["Aspect Type", "Compound"],
      ],
      ...this.aspectStages(),
      ...Object.fromEntries(
        classes.map(([className, , size]): [string, AttributePath[]] => [
          className,
          [["Compound Size", `${String(size)} Bodies`]],
        ]),
      ),
      ...Object.fromEntries(
        stelliumSizes.map((size): [string, AttributePath[]] => [
          `${String(size)} Body`,
          [["Compound Size", `${String(size)} Bodies`]],
        ]),
      ),
      ...Object.fromEntries(
        patterns.map((name): [string, AttributePath[]] => [
          name,
          [
            ["Compound Aspect", name],
            ...this.natureAndHarmonic(NATURE_AND_HARMONIC_BY_PATTERN[name]),
          ],
        ]),
      ),
    };
  }

  /** The Moon's phases. */
  private buildLunarPhaseAttributeMap(): AttributeMap {
    return {
      "Monthly Lunar Cycle": [["Event Type", "Lunar"]],
      ...Object.fromEntries(
        lunarPhases.map((phase): [string, AttributePath[]] => {
          const rawTag = _.startCase(phase);

          return [rawTag, [["Lunar Phase", NAME_BY_RAW_TAG[rawTag] ?? rawTag]]];
        }),
      ),
    };
  }

  /** Each planet's phases, by the marker of its cycle, which names its planet too. */
  private buildPlanetaryCycleAttributeMaps(): Record<string, AttributeMap> {
    const spans = ["evening visibility", "morning visibility"];
    const halves = [
      "evening closing",
      "evening widening",
      "morning closing",
      "morning widening",
    ];
    const cycles: readonly [string, Body, string[]][] = [
      [
        "Martian",
        "mars",
        [
          ...Object.keys(symbolByMartianPhase),
          "evening closing",
          "morning widening",
        ],
      ],
      [
        "Mercurian",
        "mercury",
        [...Object.keys(symbolByInnerPlanetPhase), ...spans, ...halves],
      ],
      [
        "Venusian",
        "venus",
        [...Object.keys(symbolByInnerPlanetPhase), ...spans, ...halves],
      ],
    ];

    return Object.fromEntries(
      cycles.map(([marker, planet, phases]): [string, AttributeMap] => [
        marker,
        {
          [marker]: this.bodyPaths(planet),
          ...Object.fromEntries(
            phases.map((phase): [string, AttributePath[]] => [
              _.startCase(phase),
              [["Synodic Phase", _.startCase(phase)]],
            ]),
          ),
        },
      ]),
    );
  }

  /** The bodies, signs and focal bodies, over the fixed shared tags. */
  private buildSharedAttributeMap(): AttributeMap {
    return {
      ...SHARED_ATTRIBUTE_MAP,
      ...Object.fromEntries(
        aspectBodies.map((body): [string, readonly AttributePath[]] => [
          this.ephemerisConstantsService.bodyDisplayName(body),
          this.bodyPaths(body),
        ]),
      ),
      ...Object.fromEntries(
        signs.map((sign): [string, readonly AttributePath[]] => [
          _.startCase(sign),
          this.signPaths(sign),
        ]),
      ),
      ...Object.fromEntries(
        COMPOUND_ASPECT_BODIES.map((body): [string, AttributePath[]] => {
          const name = `${this.ephemerisConstantsService.bodyDisplayName(body)} Focal`;

          return [name, [["Focal Body", name]]];
        }),
      ),
    };
  }

  /** Simple aspects by name and class, with nature, harmonic, stage. */
  private buildSimpleAspectAttributeMap(): AttributeMap {
    return {
      "Simple Aspect": [["Event Type", "Aspect"]],
      ...this.aspectStages(),
      ...Object.fromEntries(
        ["Major", "Minor", "Specialty", "Declination"].map(
          (type): [string, AttributePath[]] => [
            `${type} Aspect`,
            [["Aspect Type", type]],
          ],
        ),
      ),
      ...Object.fromEntries(
        aspects.map((aspect) =>
          this.aspectValues(
            aspect,
            this.aspectType(aspect),
            this.natureAndHarmonic(NATURE_AND_HARMONIC_BY_ASPECT[aspect]),
          ),
        ),
      ),
      ...Object.fromEntries(
        declinationAspects.map((aspect) =>
          this.aspectValues(aspect, "Declination", [
            ["Aspect Nature", NATURE_BY_DECLINATION_ASPECT[aspect]],
          ]),
        ),
      ),
    };
  }

  /**
   * The Sun's yearly points and spans, its seasons and its distance from the Earth.
   */
  private buildSolarYearAttributeMap(): AttributeMap {
    return {
      "Annual Solar Cycle": [["Event Type", "Solar"], ...EARTH_PATHS],
      ...Object.fromEntries(
        ["Advancing", "Aphelion", "Perihelion", "Retreating"].map(
          (name): [string, AttributePath[]] => [
            name,
            [["Solar Apsides", name]],
          ],
        ),
      ),
      ...Object.fromEntries(
        ["Autumn", "Spring", "Summer", "Winter"].map(
          (season): [string, AttributePath[]] => [season, [["Season", season]]],
        ),
      ),
      ...Object.fromEntries([
        ...SOLAR_LIGHT_NAMES.map((name) => this.yearEvent(name, "Halves")),
        ...SOLAR_WHEEL_NAMES.map((name) => this.yearEvent(name, "Eighths")),
        ...SOLAR_INTERVAL_NAMES.map((name) =>
          this.yearEvent(name, "Sixteenths"),
        ),
      ]),
      ..._.mapValues(
        DIVISION_AND_SEASON_BY_SOLAR_CYCLE_POINT,
        ([division, season], name): readonly AttributePath[] => [
          ...this.yearEvent(name, division)[1],
          ["Season", season],
        ],
      ),
    };
  }

  /** A nature and a harmonic, or neither for a pattern with no entry. */
  private natureAndHarmonic(
    entry: readonly [string, number] | undefined,
  ): AttributePath[] {
    return entry === undefined
      ? []
      : [
          ["Aspect Nature", entry[0]],
          ["Harmonic", `Harmonic ${String(entry[1])}`],
        ];
  }

  /** A point or span of the Sun's year, with its division. */
  private yearEvent(name: string, division: string): [string, AttributePath[]] {
    return [
      name,
      [
        ["Year Event", name],
        ["Year Division", division],
      ],
    ];
  }

  // 🌎 Public Methods

  /** A body with its type, class and polarity. */
  public bodyPaths(body: Body): readonly AttributePath[] {
    const [type, bodyClass] = BODY_TYPE_BY_BODY[body];
    const polarity = POLARITY_BY_PLANET[body];
    return [
      ["Body", this.ephemerisConstantsService.bodyDisplayName(body)],
      ["Body Type", type],
      ...(bodyClass === undefined ? [] : [["Body Class", bodyClass] as const]),
      ...(polarity === undefined ? [] : [["Body Polarity", polarity] as const]),
    ];
  }

  /** A sign with its element, modality and polarity. */
  public signPaths(sign: Sign): readonly AttributePath[] {
    const element = ELEMENT_BY_SIGN[sign];

    return [
      ["Sign", _.startCase(sign)],
      ["Element", element],
      ["Modality", MODALITY_BY_SIGN[sign]],
      ["Sign Polarity", POLARITY_BY_ELEMENT[element]],
    ];
  }
}
