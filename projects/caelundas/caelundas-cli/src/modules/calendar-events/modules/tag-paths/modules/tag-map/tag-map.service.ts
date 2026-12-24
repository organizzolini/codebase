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
} from "../../../../../perfective/modules/aspects/aspects.constants";
import {
  SOLAR_INTERVAL_NAMES,
  SOLAR_LIGHT_NAMES,
  SOLAR_WHEEL_NAMES,
} from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import { DECAN_TAG_BY_DECAN } from "../../../../../perfective/modules/orbital-events/modules/ingresses/ingresses.constants";
import { TAG_ROOT, UNCLASSIFIED_RAW_TAGS } from "../../../tags/tags.constants";
import {
  BODY_CLASS_BY_BODY,
  ELEMENT_BY_SIGN,
  HALF_NAME_BY_RAW_TAG,
  KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT,
  MODALITY_BY_SIGN,
  NATURE_AND_HARMONIC_BY_ASPECT,
  NATURE_AND_HARMONIC_BY_PATTERN,
  NATURE_BY_DECLINATION_ASPECT,
  POLARITY_BY_ELEMENT,
  SYNODIC_STAGE_BY_PHASE,
} from "../../tag-dimensions.constants";

import {
  ASPECT_CLASSES,
  ASPECT_PHASE_TAG_MAP,
  COMPOUND_ASPECT,
  COMPOUND_CLASSES,
  DAILY_CYCLES,
  DIRECTION,
  ECLIPSE_TYPE_NAMES,
  HELIOS,
  LUNAR_PHASE,
  PLANETARY_PHASE_CYCLES,
  SIMPLE_ASPECT,
  TWILIGHT,
  TWILIGHT_NAMES,
} from "./tag-map.constants";

import type { Body, Sign } from "../../../../../ephemeris/ephemeris.types";
import type { DeclinationAspect } from "../../../../../perfective/modules/aspects/aspects.types";
import type { TagMap, TagPath } from "../../../tags/tags.types";

/**
 * Maps each raw tag to the tree nodes it stands for.
 */
@Injectable()
export class TagMapService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.sharedTagMap = this.buildSharedTagMap();
    this.contextTagMaps = this.buildContextTagMaps();
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Raw tags whose meaning depends on event kind, by the raw tag naming that kind. */
  public readonly contextTagMaps: Readonly<Record<string, TagMap>>;

  /** Raw tags with one meaning everywhere, the bodies among them. */
  public readonly sharedTagMap: TagMap;

  // 🔏 Private Methods

  /** The Sun's yearly points, spans and seasons, directly beneath Yearly. */
  private buildAnnualSolarCycleTagMap(): TagMap {
    return {
      "Annual Solar Cycle": [],
      ...this.mapEach(
        ["Advancing", "Aphelion", "Perihelion", "Retreating"],
        (name) => [...HELIOS, name],
      ),
      ...this.mapEach(["Autumn", "Spring", "Summer", "Winter"], (name) => [
        TAG_ROOT.yearly,
        "Season",
        name,
      ]),
      ...this.mapEach(SOLAR_INTERVAL_NAMES, (name) => [
        TAG_ROOT.yearly,
        "Interval",
        name,
      ]),
      ...this.mapEach(SOLAR_WHEEL_NAMES, (name) => [
        TAG_ROOT.yearly,
        "Wheel",
        name,
      ]),
      ...this.mapEach(SOLAR_LIGHT_NAMES, (name) => [
        TAG_ROOT.yearly,
        "Light",
        name,
      ]),
      ..._.mapValues(
        KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT,
        ([kind, season], name): readonly TagPath[] => [
          [TAG_ROOT.yearly, ...kind, name],
          [TAG_ROOT.yearly, "Season", season],
        ],
      ),
    };
  }

  /** Compound aspects by class and name, with phase, nature, harmonic. */
  private buildCompoundAspectTagMap(): TagMap {
    return this.mergeTagMaps(
      ASPECT_PHASE_TAG_MAP,
      {
        "Compound Aspect": [COMPOUND_ASPECT],
        ...this.mapClasses(COMPOUND_ASPECT, COMPOUND_CLASSES),
      },
      _.mapValues(NATURE_AND_HARMONIC_BY_PATTERN, (natureAndHarmonic) =>
        this.natureAndHarmonicPaths(natureAndHarmonic),
      ),
    );
  }

  /** The map of each event kind, planetary phases included. */
  private buildContextTagMaps(): Record<string, TagMap> {
    return {
      ...this.buildPlanetaryCycleTagMaps(),
      "Compound Aspect": this.buildCompoundAspectTagMap(),
      // A moment a span starts or ends on, or a station: stored, but left out of the built-in views.
      Boundary: {
        Boundary: [[TAG_ROOT.temporality, "Perfective", "Boundary"]],
      },
      // A station is the instant a planet turns, under Station by the direction it turns to.
      Direction: {
        Direct: [[...DIRECTION, "Station", "Prograde"]],
        Direction: [],
        Retrograde: [[...DIRECTION, "Station", "Retrograde"]],
      },
      Directs: { Directs: [[...DIRECTION, "Prograde"]] },
      Eclipse: this.buildEclipseTagMap(),
      Ingress: this.mapNone(["Decan", "Ingress", "Peak"]),
      "Planetary Phase": {
        "Planetary Phase": [[TAG_ROOT.planetary, "Synodic"]],
      },
      Retrogrades: { Retrogrades: [[...DIRECTION, "Retrograde"]] },
      "Simple Aspect": this.buildSimpleAspectTagMap(),
      ...this.buildDailyCycleTagMaps(),
      "Annual Solar Cycle": this.buildAnnualSolarCycleTagMap(),
      ...this.buildLunarCycleTagMaps(),
    };
  }

  /** The twilights, then the Moon's and Sun's daily cycles, each with its points beneath it. */
  private buildDailyCycleTagMaps(): Record<string, TagMap> {
    return {
      Twilight: this.buildTwilightTagMap(),
      ...Object.fromEntries(
        DAILY_CYCLES.map(([name, points]): [string, TagMap] => {
          const cycle: TagPath = [
            TAG_ROOT.daily,
            name.replace(/^Daily /u, "").replace(/ Cycle$/u, ""),
          ];

          return [
            name,
            {
              [name]: [cycle],
              ...Object.fromEntries(
                points.map(([rawTag, point]): [string, readonly TagPath[]] => [
                  rawTag,
                  [[...cycle, point]],
                ]),
              ),
            },
          ];
        }),
      ),
    };
  }

  /** An eclipse's frames and phases; its kind comes from the event. */
  private buildEclipseTagMap(): TagMap {
    return {
      ...this.mapNone(["Eclipse", "Lunar", "Solar", ...ECLIPSE_TYPE_NAMES]),
      ...this.mapEach(["Geocentric", "Topocentric Visibility"], (name) => [
        TAG_ROOT.eclipse,
        "Frame",
        name.replace(/ Visibility$/u, ""),
      ]),
      ...this.mapEach(["Beginning", "Ending", "Maximum"], (name) => [
        TAG_ROOT.eclipse,
        "Phase",
        name,
      ]),
    };
  }

  /** The Moon's distance and phases. */
  private buildLunarCycleTagMaps(): Record<string, TagMap> {
    return {
      "Lunar Apsides": {
        "Lunar Apsides": [[TAG_ROOT.lunar, "Apsides"]],
        ...this.mapEach(
          ["Advancing", "Apogee", "Perigee", "Retreating"],
          (name) => [TAG_ROOT.lunar, "Apsides", name],
        ),
      },
      "Monthly Lunar Cycle": {
        "Monthly Lunar Cycle": [LUNAR_PHASE],
        ...this.mapEach(
          lunarPhases.map((phase) => _.startCase(phase)),
          (name) => [...LUNAR_PHASE, name],
        ),
      },
    };
  }

  /** Each planet's phases, by the marker of its cycle. */
  private buildPlanetaryCycleTagMaps(): Record<string, TagMap> {
    return Object.fromEntries(
      PLANETARY_PHASE_CYCLES.map((cycle) => [
        cycle.marker,
        this.mapPlanetaryPhases(cycle),
      ]),
    );
  }

  /** The bodies, signs, decans, halves and focal bodies. */
  private buildSharedTagMap(): TagMap {
    return {
      ...Object.fromEntries(
        aspectBodies.map((body): [string, readonly TagPath[]] => [
          this.ephemerisConstantsService.bodyDisplayName(body),
          this.bodyPaths(body),
        ]),
      ),
      ...this.mapNone(UNCLASSIFIED_RAW_TAGS),
      ...Object.fromEntries(
        signs.map((sign): [string, readonly TagPath[]] => [
          _.startCase(sign),
          this.signPaths(sign),
        ]),
      ),
      ...this.mapEach(Object.values(DECAN_TAG_BY_DECAN), (name) => [
        TAG_ROOT.sign,
        "Transit",
        "Decan",
        name,
      ]),
      ..._.mapValues(HALF_NAME_BY_RAW_TAG, (name): readonly TagPath[] => [
        [TAG_ROOT.sign, "Transit", "Half", name],
      ]),
      // Which sphere an event is in is its root's job now, not a tag's.
      ...this.mapNone(["Lunar", "Solar"]),
      ...this.mapEach(
        COMPOUND_ASPECT_BODIES.map(
          (body) =>
            `${this.ephemerisConstantsService.bodyDisplayName(body)} Focal`,
        ),
        (name) => [...COMPOUND_ASPECT, "Focal Body", name],
      ),
    };
  }

  /** Simple aspects by class and name, with nature, harmonic, phase. */
  private buildSimpleAspectTagMap(): TagMap {
    return this.mergeTagMaps(
      ASPECT_PHASE_TAG_MAP,
      {
        "Simple Aspect": [SIMPLE_ASPECT],
        ...this.mapClasses(SIMPLE_ASPECT, ASPECT_CLASSES),
        ...this.mapClasses(SIMPLE_ASPECT, [
          ["Declination Aspect", declinationAspects],
        ]),
      },
      Object.fromEntries(
        declinationAspects.map((aspect): [string, readonly TagPath[]] => [
          _.startCase(aspect),
          [this.declinationNaturePath(aspect)],
        ]),
      ),
      Object.fromEntries(
        aspects.map((aspect): [string, readonly TagPath[]] => [
          _.startCase(aspect),
          this.natureAndHarmonicPaths(NATURE_AND_HARMONIC_BY_ASPECT[aspect]),
        ]),
      ),
    );
  }

  /** The twilights, and the daylight and night between them. */
  private buildTwilightTagMap(): TagMap {
    return {
      Twilight: [TWILIGHT],
      ...this.mapEach(TWILIGHT_NAMES, (name) => [...TWILIGHT, name]),
      ...this.mapEach(["Daylight", "Night"], (name) => [
        TAG_ROOT.daily,
        "Solar",
        name,
      ]),
      ...this.mapNone(["Evening", "Morning"]),
    };
  }

  /**
   * Maps each class under `parent`, and each name in it, to its node, title-cased.
   */
  private mapClasses(
    parent: TagPath,
    classes: readonly (readonly [string, readonly string[]])[],
  ): TagMap {
    return Object.fromEntries(
      classes.flatMap(([className, names]): [string, readonly TagPath[]][] => {
        const classPath = this.classPath(parent, className);

        return [
          [className, [classPath]],
          ...names.map((name): [string, readonly TagPath[]] => [
            _.startCase(name),
            [[...classPath, _.startCase(name)]],
          ]),
        ];
      }),
    );
  }

  /** A map from each name to the one node `toPath` puts it at. */
  private mapEach(
    names: readonly string[],
    toPath: (name: string) => TagPath,
  ): TagMap {
    return Object.fromEntries(names.map((name) => [name, [toPath(name)]]));
  }

  /** A map from each name to no node at all, as it classifies nothing. */
  private mapNone(names: readonly string[]): TagMap {
    return Object.fromEntries(names.map((name) => [name, []]));
  }

  /**
   * Raw tags of a planet's phase events; stages sit directly beneath Synodic, with distinct phase names beneath them.
   */
  private mapPlanetaryPhases(
    cycle: (typeof PLANETARY_PHASE_CYCLES)[number],
  ): TagMap {
    const { marker, phases, planet } = cycle;
    const synodicPath: TagPath = [TAG_ROOT.planetary, "Synodic"];

    return {
      [marker]: [[...synodicPath, marker], ...this.bodyPaths(planet)],
      ...Object.fromEntries(
        phases.map((phase): [string, readonly TagPath[]] => {
          const name = _.startCase(phase);
          const stage = SYNODIC_STAGE_BY_PHASE[phase] ?? name;
          const stagePath: TagPath = [...synodicPath, stage];

          return [name, [name === stage ? stagePath : [...stagePath, name]]];
        }),
      ),
    };
  }

  /** One map holding every path each raw tag has in any of `maps`. */
  private mergeTagMaps(...maps: readonly TagMap[]): TagMap {
    const merged = new Map<string, TagPath[]>();

    for (const map of maps) {
      for (const [rawTag, paths] of Object.entries(map)) {
        merged.set(rawTag, [...(merged.get(rawTag) ?? []), ...paths]);
      }
    }

    return Object.fromEntries(merged);
  }

  // 🌎 Public Methods

  /** The one node a body's raw tag stands for, under its class. */
  public bodyPaths(body: Body): readonly TagPath[] {
    return [
      [
        TAG_ROOT.body,
        ...BODY_CLASS_BY_BODY[body],
        this.ephemerisConstantsService.bodyDisplayName(body),
      ],
    ];
  }

  /** The node of an aspect class, such as "Major Aspect", under `parent`. */
  public classPath(parent: TagPath, className: string): TagPath {
    return [...parent, className.replace(/ Aspect$/u, "")];
  }

  /** A declination aspect's nature; it has no harmonic. */
  public declinationNaturePath(aspect: DeclinationAspect): TagPath {
    return [TAG_ROOT.aspect, "Nature", NATURE_BY_DECLINATION_ASPECT[aspect]];
  }

  /** The nodes an aspect's nature and harmonic stand for; both sit under Aspect. */
  public natureAndHarmonicPaths([nature, harmonic]: readonly [
    string,
    number,
  ]): readonly TagPath[] {
    return [
      [TAG_ROOT.aspect, "Nature", nature],
      [TAG_ROOT.aspect, "Harmonic", `Harmonic ${String(harmonic)}`],
    ];
  }

  /**
   * The nodes a sign stands for: the sign itself, and beneath Zodiac,
   * the element, modality and polarity it implies.
   */
  public signPaths(sign: Sign): readonly [TagPath, ...TagPath[]] {
    const element = ELEMENT_BY_SIGN[sign];

    return [
      [TAG_ROOT.sign, "Zodiac", _.startCase(sign)],
      [TAG_ROOT.sign, "Zodiac", "Element", element],
      [TAG_ROOT.sign, "Zodiac", "Modality", MODALITY_BY_SIGN[sign]],
      [TAG_ROOT.sign, "Zodiac", "Polarity", POLARITY_BY_ELEMENT[element]],
    ];
  }
}
