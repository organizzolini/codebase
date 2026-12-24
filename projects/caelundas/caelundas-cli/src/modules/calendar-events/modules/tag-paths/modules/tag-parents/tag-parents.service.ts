import { Injectable } from "@nestjs/common";
import _ from "lodash";

import {
  asteroids,
  signs,
} from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  declinationAspects,
} from "../../../../../perfective/modules/aspects/aspects.constants";
import { TAG_ROOT } from "../../../tags/tags.constants";
import { tagSlugPath } from "../../../tags/tags.utilities";
import {
  ASTEROID_PLACEMENT,
  BODY_CLASS_BY_BODY,
  FORTUNE_BY_PLANET,
  KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT,
  NATURE_AND_HARMONIC_BY_ASPECT,
  NATURE_AND_HARMONIC_BY_PATTERN,
  POINT_NAMES,
  POINT_SUBGROUP_BY_POINT,
} from "../../tag-dimensions.constants";
import {
  ASPECT_CLASSES,
  COMPOUND_ASPECT,
  COMPOUND_CLASSES,
  SIMPLE_ASPECT,
} from "../tag-map/tag-map.constants";
import { TagMapService } from "../tag-map/tag-map.service";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { TagPath } from "../../../tags/tags.types";

/**
 * Names the parents a tag sits under besides the one its own path runs through.
 */
@Injectable()
export class TagParentsService {
  // 🏗 Dependency Injection

  constructor(private readonly tagMapService: TagMapService) {
    this.otherParentsBySlugPath = Object.fromEntries([
      ...this.signEntries(),
      ...this.simpleAspectEntries(),
      ...this.declinationAspectEntries(),
      ...this.compoundAspectEntries(),
      ...this.solarCycleEntries(),
      ...this.bodyEntries(),
    ]);
  }

  // 🔐 Private Fields

  /** Other parents of a tag by its slug path; most tags have none. */
  private readonly otherParentsBySlugPath: Readonly<
    Record<string, readonly TagPath[]>
  >;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each body's other parents: its group, subgroup or fortune. */
  private bodyEntries(): [string, readonly TagPath[]][] {
    return [
      ...aspectBodies.flatMap((body) => {
        const fortune = FORTUNE_BY_PLANET[body];

        return this.bodyEntry(body, [
          ...(BODY_CLASS_BY_BODY[body][0] === "Planet"
            ? [[TAG_ROOT.body, "Planet"] as const]
            : []),
          ...(fortune === undefined
            ? []
            : [[TAG_ROOT.body, "Planet", "Polarity", fortune] as const]),
        ]);
      }),
      ...asteroids
        .filter((asteroid) => asteroid !== "lilith")
        .flatMap((asteroid) =>
          this.bodyEntry(asteroid, [
            [TAG_ROOT.body, "Asteroid", ASTEROID_PLACEMENT[asteroid].subgroup],
          ]),
        ),
      ...POINT_NAMES.flatMap((point) =>
        this.bodyEntry(point, [
          [TAG_ROOT.body, "Point", POINT_SUBGROUP_BY_POINT[point]],
        ]),
      ),
    ];
  }

  /** A body's node and its other parents; nothing when it has none. */
  private bodyEntry(
    body: Body,
    parents: readonly TagPath[],
  ): [string, readonly TagPath[]][] {
    return parents.length === 0
      ? []
      : this.tagMapService
          .bodyPaths(body)
          .map((path) => [tagSlugPath(path), parents]);
  }

  /** The nature and harmonic of each compound class and pattern the nature table lists. */
  private compoundAspectEntries(): [string, readonly TagPath[]][] {
    return COMPOUND_CLASSES.flatMap(([className, names]) => {
      const classPath = this.tagMapService.classPath(
        COMPOUND_ASPECT,
        className,
      );
      const nodes = [
        classPath,
        ...names.map((name): TagPath => [...classPath, _.startCase(name)]),
      ];

      return nodes.flatMap((node): [string, readonly TagPath[]][] => {
        const entry = NATURE_AND_HARMONIC_BY_PATTERN[node.at(-1) ?? ""];

        return entry === undefined
          ? []
          : [
              [
                tagSlugPath(node),
                this.tagMapService.natureAndHarmonicPaths(entry),
              ],
            ];
      });
    });
  }

  /** The nature of each declination aspect. */
  private declinationAspectEntries(): [string, readonly TagPath[]][] {
    const classPath = this.tagMapService.classPath(
      SIMPLE_ASPECT,
      "Declination Aspect",
    );

    return declinationAspects.map((aspect) => [
      tagSlugPath([...classPath, _.startCase(aspect)]),
      [this.tagMapService.declinationNaturePath(aspect)],
    ]);
  }

  /** Each sign's element, modality and polarity. */
  private signEntries(): [string, readonly TagPath[]][] {
    return signs.map((sign) => {
      const [node, ...groups] = this.tagMapService.signPaths(sign);

      return [tagSlugPath(node), groups];
    });
  }

  /** The nature and harmonic of each simple aspect. */
  private simpleAspectEntries(): [string, readonly TagPath[]][] {
    return ASPECT_CLASSES.flatMap(([className, names]) =>
      names.map((aspect): [string, readonly TagPath[]] => [
        tagSlugPath([
          ...this.tagMapService.classPath(SIMPLE_ASPECT, className),
          _.startCase(aspect),
        ]),
        this.tagMapService.natureAndHarmonicPaths(
          NATURE_AND_HARMONIC_BY_ASPECT[aspect],
        ),
      ]),
    );
  }

  /** The season of each point of the Sun's year. */
  private solarCycleEntries(): [string, readonly TagPath[]][] {
    return Object.entries(KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT).map(
      ([name, [kind, season]]) => [
        tagSlugPath([TAG_ROOT.yearly, ...kind, name]),
        [[TAG_ROOT.yearly, "Season", season]],
      ],
    );
  }

  // 🌎 Public Methods

  /** Every path that is another parent of some tag, repeats included. */
  public allOtherParents(): readonly TagPath[] {
    return Object.values(this.otherParentsBySlugPath).flat();
  }

  /** The other parents the node at `path` sits under, each as a path; none for most nodes. */
  public otherParents(path: readonly string[]): readonly TagPath[] {
    return this.otherParentsBySlugPath[tagSlugPath(path)] ?? [];
  }
}
