import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { asteroids } from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { TAG_ROOT } from "../tags/tags.constants";
import { tagSlugPath } from "../tags/tags.utilities";

import { ECLIPSE_TYPE_NAMES } from "./modules/tag-map/tag-map.constants";
import { TagMapService } from "./modules/tag-map/tag-map.service";
import { TagParentsService } from "./modules/tag-parents/tag-parents.service";
import {
  ASTEROID_PLACEMENT,
  ASTEROID_SUBGROUPS,
  DURATION_UNITS,
  POINT_NAMES,
  POINT_SUBGROUP_BY_POINT,
  POINT_SUBGROUPS,
  SIGNS_BY_DIGNITY_BY_PLANET,
} from "./tag-dimensions.constants";
import { TAG_CHILD_RANKS } from "./tag-rank.constants";

import type { Body } from "../../../ephemeris/ephemeris.types";
import type { ClassifiableEvent, TagMap, TagPath } from "../tags/tags.types";

/**
 * Works out the tree paths an event's raw tags stand for, and the keys, slugs and ranks that tell nodes apart.
 */
@Injectable()
export class TagPathsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly tagMapService: TagMapService,
    private readonly tagParentsService: TagParentsService,
  ) {
    this.childRanks = { ...TAG_CHILD_RANKS, ...this.bodyChildRanks() };
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Each node's ranked children, by parent slug path; roots under "". */
  public readonly childRanks: Readonly<Record<string, readonly string[]>>;

  // 🔏 Private Methods

  /** The minor planets and points in rank order, whole and by subgroup. */
  private bodyChildRanks(): Record<string, readonly string[]> {
    const name = (body: Body): string =>
      this.ephemerisConstantsService.bodyDisplayName(body);
    const rankedAsteroids = _.sortBy(
      asteroids.filter((asteroid) => asteroid !== "lilith"),
      (asteroid) => ASTEROID_PLACEMENT[asteroid].rank,
    );

    return {
      body_asteroid: [
        ...ASTEROID_SUBGROUPS,
        ...rankedAsteroids.map((asteroid) => name(asteroid)),
      ],
      ...Object.fromEntries(
        ASTEROID_SUBGROUPS.map((subgroup): [string, string[]] => [
          tagSlugPath([TAG_ROOT.body, "Asteroid", subgroup]),
          rankedAsteroids
            .filter(
              (asteroid) => ASTEROID_PLACEMENT[asteroid].subgroup === subgroup,
            )
            .map((asteroid) => name(asteroid)),
        ]),
      ),
      body_point: [
        ...POINT_SUBGROUPS,
        ...POINT_NAMES.map((point) => name(point)),
      ],
      ...Object.fromEntries(
        POINT_SUBGROUPS.map((subgroup): [string, string[]] => [
          tagSlugPath([TAG_ROOT.body, "Point", subgroup]),
          POINT_NAMES.filter(
            (point) => POINT_SUBGROUP_BY_POINT[point] === subgroup,
          ).map((point) => name(point)),
        ]),
      ),
    };
  }

  /**
   * The dignity of a traditional planet in the sign an ingress names: the strongest listing dignity, or peregrine.
   */
  private dignityPaths(rawTags: ReadonlySet<string>): TagPath[] {
    const planet = [...rawTags]
      .map((rawTag) =>
        this.ephemerisConstantsService.bodyFromDisplayName(rawTag),
      )
      .find((body) => body !== undefined && body in SIGNS_BY_DIGNITY_BY_PLANET);
    const sign = [...rawTags]
      .map((rawTag) => rawTag.toLowerCase())
      .find((name) => this.ephemerisConstantsService.isSign(name));
    const dignities =
      planet === undefined ? undefined : SIGNS_BY_DIGNITY_BY_PLANET[planet];

    if (
      dignities === undefined ||
      sign === undefined ||
      !this.ephemerisConstantsService.isSign(sign)
    ) {
      return [];
    }

    const [dignity] = dignities.find(([, signs]) => signs.includes(sign)) ?? [
      "Peregrine",
    ];

    return [[TAG_ROOT.sign, "Dignity", dignity]];
  }

  /**
   * The unit a span lasts, the largest of `DURATION_UNITS` it reaches, Minutes for less; an instant and an open span have none.
   */
  private durationPaths(event: ClassifiableEvent): TagPath[] {
    const minutes = (event.end.valueOf() - event.start.valueOf()) / 60_000;

    if (minutes === 0 || !Number.isFinite(minutes)) {
      return [];
    }

    const unit = DURATION_UNITS.findLast(([, minimum]) => minutes >= minimum);

    return [[TAG_ROOT.temporality, "Progressive", unit?.[0] ?? "Minutes"]];
  }

  /** An eclipse's kind, from the body eclipsed and the eclipse's type. */
  private eclipsePaths(rawTags: ReadonlySet<string>): TagPath[] {
    const body = this.findRawTag(rawTags, ["Lunar", "Solar"]);

    if (!rawTags.has("Eclipse") || body === undefined) {
      return [];
    }

    const eclipseType = this.findRawTag(rawTags, ECLIPSE_TYPE_NAMES);

    return [
      eclipseType === undefined
        ? [TAG_ROOT.eclipse, body]
        : [TAG_ROOT.eclipse, body, eclipseType],
    ];
  }

  /** The raw tag of `rawTags` that is one of `names`, if any. */
  private findRawTag(
    rawTags: ReadonlySet<string>,
    names: readonly string[],
  ): string | undefined {
    return names.find((name) => rawTags.has(name));
  }

  /**
   * An ingress or stay sits under `sign_transit`: under Full when it is of the whole sign, or under its decan or half when its raw tags carry one. A traditional planet's also carries dignity.
   */
  private ingressPaths(rawTags: ReadonlySet<string>): TagPath[] {
    if (!rawTags.has("Ingress")) {
      return [];
    }

    const slice = (["Decan", "Peak"] as const).find((tag) => rawTags.has(tag));
    const transit: TagPath =
      slice === undefined
        ? [TAG_ROOT.sign, "Transit", "Full"]
        : [TAG_ROOT.sign, "Transit", slice === "Peak" ? "Half" : slice];

    return [transit, ...this.dignityPaths(rawTags)];
  }

  /** Whether an event is a single moment rather than a span. */
  private isInstant(event: ClassifiableEvent): boolean {
    return event.start.valueOf() === event.end.valueOf();
  }

  /** The paths the shared and context maps give each raw tag, less the twilight a daylight or night tag only marks. */
  private mappedRawTagPaths(rawTags: ReadonlySet<string>): TagPath[] {
    const maps = [
      this.tagMapService.sharedTagMap,
      ...[...rawTags].flatMap((rawTag) => {
        const map = this.tagMapService.contextTagMaps[rawTag];
        return map === undefined ? [] : [map];
      }),
    ];

    // Daylight and night are times of day, not twilights, though a twilight tag marks them.
    const isDayOrNight = rawTags.has("Daylight") || rawTags.has("Night");
    const twilight = this.tagPathKey([TAG_ROOT.daily, "Twilight"]);

    return [...rawTags]
      .flatMap((rawTag) => this.mapRawTag(rawTag, maps))
      .filter((path) => !isDayOrNight || this.tagPathKey(path) !== twilight);
  }

  /**
   * Paths a raw tag stands for in the maps that apply, or a root named for itself when none knows it.
   */
  private mapRawTag(rawTag: string, maps: readonly TagMap[]): TagPath[] {
    const known = maps
      .filter((map) => Object.hasOwn(map, rawTag))
      .map((map) => map[rawTag])
      .filter((paths) => paths !== undefined);

    if (known.length === 0) {
      return [[rawTag]];
    }

    return known.flat();
  }

  /**
   * Every path of names a node is found under: through each parent of its own path and of the ancestors above it.
   */
  private nodePaths(path: readonly string[]): string[][] {
    const name = path.at(-1) ?? "";
    const parents = path.length > 1 ? this.nodePaths(path.slice(0, -1)) : [[]];
    const others = this.tagParentsService
      .otherParents(path)
      .flatMap((other) => this.nodePaths(other));

    return [...parents, ...others].map((above) => [...above, name]);
  }

  /**
   * Drops repeated paths and every path another one runs through, as the
   * deeper path carries its ancestors already, and sorts what is left.
   */
  private pruneAncestorPaths(paths: readonly TagPath[]): TagPath[] {
    const byKey = new Map(paths.map((path) => [this.tagPathKey(path), path]));
    const keys = [...byKey.keys()];

    return [...byKey.entries()]
      .filter(
        ([key]) => !keys.some((other) => other.startsWith(`${key}\u0000`)),
      )
      .toSorted(([a], [b]) => (a < b ? -1 : 1))
      .map(([, path]) => path);
  }

  // 🌎 Public Methods

  /**
   * The tree nodes an event links to, as root-to-node paths; a raw tag no map knows becomes a root of its own.
   */
  public classifyEvent(event: ClassifiableEvent): TagPath[] {
    const rawTags = new Set(event.tags);

    return this.pruneAncestorPaths([
      ...this.mappedRawTagPaths(rawTags),
      ...this.ingressPaths(rawTags),
      ...this.eclipsePaths(rawTags),
      ...this.durationPaths(event),
      [
        TAG_ROOT.temporality,
        this.isInstant(event) ? "Perfective" : "Progressive",
      ],
    ]);
  }

  /**
   * Every tag path the known taxonomy defines, with every ancestor prefix once.
   */
  public knownTagPaths(): TagPath[] {
    const paths = new Map<string, TagPath>();
    const add = (path: TagPath): void => {
      const [root, ...rest] = path;

      for (let length = 0; length <= rest.length; length += 1) {
        const prefix: TagPath = [root, ...rest.slice(0, length)];
        paths.set(this.tagPathKey(prefix), prefix);
      }
    };

    for (const map of [
      this.tagMapService.sharedTagMap,
      ...Object.values(this.tagMapService.contextTagMaps),
    ]) {
      for (const nodes of Object.values(map)) {
        for (const node of nodes) {
          add(node);
        }
      }
    }

    for (const extra of [
      ...this.tagParentsService.allOtherParents(),
      [TAG_ROOT.sign, "Transit", "Full"],
      [TAG_ROOT.sign, "Dignity", "Detriment"],
      [TAG_ROOT.sign, "Dignity", "Domicile"],
      [TAG_ROOT.sign, "Dignity", "Exaltation"],
      [TAG_ROOT.sign, "Dignity", "Fall"],
      [TAG_ROOT.sign, "Dignity", "Peregrine"],
      [TAG_ROOT.eclipse, "Solar", "Annular"],
      [TAG_ROOT.eclipse, "Solar", "Hybrid"],
      [TAG_ROOT.eclipse, "Solar", "Partial"],
      [TAG_ROOT.eclipse, "Solar", "Total"],
      [TAG_ROOT.eclipse, "Lunar", "Partial"],
      [TAG_ROOT.eclipse, "Lunar", "Penumbral"],
      [TAG_ROOT.eclipse, "Lunar", "Total"],
      [TAG_ROOT.temporality, "Perfective"],
      ...DURATION_UNITS.map(([unit]): TagPath => [
        TAG_ROOT.temporality,
        "Progressive",
        unit,
      ]),
    ] as const) {
      add(extra);
    }

    return [...paths.values()];
  }

  /** The key an edge is told apart by: its parent and child ids. */
  public tagEdgeKey(parentId: string, childId: string): string {
    return `${parentId}\u0000${childId}`;
  }

  /**
   * A tag's stable identity across databases: slugs joined by `_` along its shortest path, ties by text.
   */
  public tagKey(path: readonly string[]): string {
    const keys = this.nodePaths(path).map((nodePath) => tagSlugPath(nodePath));

    return (
      _.sortBy(keys, [(key) => key.split("_").length, (key) => key])[0] ?? ""
    );
  }

  /**
   * The key a node is found by among stored nodes: its parent and name, unique because names are unique among siblings.
   */
  public tagNodeKey(parentId: null | string, name: string): string {
    return `${parentId ?? ""}\u0000${name}`;
  }

  /** The key a path is told apart by: its names, in order. */
  public tagPathKey(path: TagPath): string {
    return path.join("\u0000");
  }

  /**
   * Where a node sits among its siblings: its place, from 1, in its parent's list in `childRanks`, or 0 when it is not listed.
   */
  public tagRank(path: readonly string[]): number {
    const siblings = this.childRanks[tagSlugPath(path.slice(0, -1))];
    const index = siblings?.indexOf(path.at(-1) ?? "") ?? -1;

    return index + 1;
  }
}
