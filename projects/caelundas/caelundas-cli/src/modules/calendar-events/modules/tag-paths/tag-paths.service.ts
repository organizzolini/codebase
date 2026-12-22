import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { asteroids } from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  aspectBodies,
  COMPOUND_ASPECT_BODIES,
} from "../../../perfective/modules/aspects/aspects.constants";
import { TAG_EXTRA_PARENTS } from "../tags/modules/tag-metadata/tag-metadata-parents.constants";
import { TAG_ROOT } from "../tags/tags.constants";

import {
  ASTEROID_PLACEMENT,
  ASTEROID_SUBGROUPS,
  BODY_CLASS_BY_BODY,
  DURATION_UNITS,
  FORTUNE_BY_PLANET,
  POINT_NAMES,
  POINT_SUBGROUP_BY_POINT,
  POINT_SUBGROUPS,
  SIGNS_BY_DIGNITY_BY_PLANET,
} from "./tag-dimensions.constants";
import {
  CONTEXT_TAG_MAPS,
  ECLIPSE_TYPE_NAMES,
  PLANETARY_PHASE_CYCLES,
  SHARED_TAG_MAP,
} from "./tag-map.constants";
import { mapEach, mapPlanetaryPhases } from "./tag-map.functions";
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
  ) {
    this.sharedTagMap = {
      ...Object.fromEntries(
        aspectBodies.map((body): [string, readonly TagPath[]] => [
          this.ephemerisConstantsService.bodyDisplayName(body),
          this.bodyPaths(body),
        ]),
      ),
      ...SHARED_TAG_MAP,
      ...mapEach(
        COMPOUND_ASPECT_BODIES.map(
          (body) =>
            `${this.ephemerisConstantsService.bodyDisplayName(body)} Focal`,
        ),
        (name) => [TAG_ROOT.aspect, "Compound", "Focal Body", name],
      ),
    };
    this.contextTagMaps = {
      ...Object.fromEntries(
        PLANETARY_PHASE_CYCLES.map(
          ({ marker, phases, planet }): [string, TagMap] => [
            marker,
            mapPlanetaryPhases({
              marker,
              phases,
              planetPaths: this.bodyPaths(planet),
            }),
          ],
        ),
      ),
      ...CONTEXT_TAG_MAPS,
    };
    this.extraParents = { ...TAG_EXTRA_PARENTS, ...this.bodyExtraParents() };
    this.childRanks = { ...TAG_CHILD_RANKS, ...this.bodyChildRanks() };
  }

  // 🔐 Private Fields

  /** Raw tags whose meaning depends on event kind, planetary phases included. */
  private readonly contextTagMaps: Readonly<Record<string, TagMap>>;

  /** Other parents of a tag by its path, the bodies' among them. */
  private readonly extraParents: Readonly<Record<string, readonly TagPath[]>>;

  /** Raw tags with one meaning everywhere: the shared ones and each body's. */
  private readonly sharedTagMap: TagMap;

  // 🔑 Public Fields

  /** Each node's children in rank order, by parent path; roots under "". */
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
      "Body / Asteroid": [
        ...ASTEROID_SUBGROUPS,
        ...rankedAsteroids.map((asteroid) => name(asteroid)),
      ],
      ...Object.fromEntries(
        ASTEROID_SUBGROUPS.map((subgroup): [string, string[]] => [
          `Body / Asteroid / ${subgroup}`,
          rankedAsteroids
            .filter(
              (asteroid) => ASTEROID_PLACEMENT[asteroid].subgroup === subgroup,
            )
            .map((asteroid) => name(asteroid)),
        ]),
      ),
      "Body / Point": [
        ...POINT_SUBGROUPS,
        ...POINT_NAMES.map((point) => name(point)),
      ],
      ...Object.fromEntries(
        POINT_SUBGROUPS.map((subgroup): [string, string[]] => [
          `Body / Point / ${subgroup}`,
          POINT_NAMES.filter(
            (point) => POINT_SUBGROUP_BY_POINT[point] === subgroup,
          ).map((point) => name(point)),
        ]),
      ),
    };
  }

  /** Each body's other parents: its group, subgroup or fortune. */
  private bodyExtraParents(): Record<string, readonly TagPath[]> {
    const entry = (
      body: Body,
      parents: readonly TagPath[],
    ): [string, readonly TagPath[]][] =>
      parents.length === 0
        ? []
        : this.bodyPaths(body).map((path) => [path.join(" / "), parents]);

    return Object.fromEntries([
      ...aspectBodies.flatMap((body) => {
        const fortune = FORTUNE_BY_PLANET[body];

        return entry(body, [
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
          entry(asteroid, [
            [TAG_ROOT.body, "Asteroid", ASTEROID_PLACEMENT[asteroid].subgroup],
          ]),
        ),
      ...POINT_NAMES.flatMap((point) =>
        entry(point, [
          [TAG_ROOT.body, "Point", POINT_SUBGROUP_BY_POINT[point]],
        ]),
      ),
    ]);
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
   * The unit a span lasts, the largest of `DURATION_UNITS` it reaches, Minutes for less; an instant has none.
   */
  private durationPaths(event: ClassifiableEvent): TagPath[] {
    if (this.isInstant(event)) {
      return [];
    }

    const minutes = (event.end.valueOf() - event.start.valueOf()) / 60_000;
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
   * An ingress or stay sits under Sign / Transit: under Full when it is of the whole sign, or under its decan or half when its raw tags carry one. A traditional planet's also carries dignity.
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
      this.sharedTagMap,
      ...[...rawTags].flatMap((rawTag) => {
        const map = this.contextTagMaps[rawTag];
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
    const extras = (this.extraParents[path.join(" / ")] ?? []).flatMap(
      (extra) => this.nodePaths(extra),
    );

    return [...parents, ...extras].map((above) => [...above, name]);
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
      this.sharedTagMap,
      ...Object.values(this.contextTagMaps),
    ]) {
      for (const nodes of Object.values(map)) {
        for (const node of nodes) {
          add(node);
        }
      }
    }

    for (const extra of [
      ...Object.values(this.extraParents).flat(),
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

  /** The other parents the node at `path` sits under, each as a path; none for most nodes. */
  public tagExtraParents(path: TagPath): readonly TagPath[] {
    return this.extraParents[path.join(" / ")] ?? [];
  }

  /**
   * A tag's stable identity across databases: slugs joined by `_` along its shortest path, ties by text.
   */
  public tagKey(path: readonly string[]): string {
    const keys = this.nodePaths(path).map((nodePath) =>
      nodePath.map((name) => this.tagSlug(name)).join("_"),
    );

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
    const siblings = this.childRanks[path.slice(0, -1).join(" / ")];
    const index = siblings?.indexOf(path.at(-1) ?? "") ?? -1;

    return index + 1;
  }

  /**
   * A tag name as its `tags.slug` column holds it: lowercase, runs of other
   * characters as one `-`, trimmed. Throws when nothing is left.
   */
  public tagSlug(name: string): string {
    const slug = name
      .toLowerCase()
      .replaceAll(/[^a-z\d]+/gu, "-")
      .replaceAll(/^-|-$/gu, "");

    if (slug === "") {
      throw new Error(
        `🚫 The tag name "${name}" has no letters or digits to slug.`,
      );
    }

    return slug;
  }
}
