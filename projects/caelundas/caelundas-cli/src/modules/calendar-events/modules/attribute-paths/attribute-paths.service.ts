import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import {
  DURATION_UNITS,
  SIGNS_BY_DIGNITY_BY_PLANET,
} from "./attribute-values.constants";
import { AttributeMapService } from "./modules/attribute-map/attribute-map.service";

import type {
  AttributeMap,
  AttributePath,
  ClassifiableEvent,
} from "../attributes/attributes.types";

/**
 * Works out the field values an event's raw tags and times stand for.
 */
@Injectable()
export class AttributePathsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly attributeMapService: AttributeMapService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The dignity of a planet in the sign an ingress names: the strongest listing dignity, or peregrine.
   */
  private dignityPaths(rawTags: ReadonlySet<string>): AttributePath[] {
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

    return [["Dignity", dignity]];
  }

  /**
   * An ingress is of the whole sign unless it names a decan or half; reaching a sign's peak enters its second half. A planet's carries its dignity.
   */
  private ingressPaths(rawTags: ReadonlySet<string>): AttributePath[] {
    if (!rawTags.has("Ingress")) {
      return [];
    }

    const isHalfNamed = rawTags.has("Before Peak") || rawTags.has("After Peak");
    const portions: AttributePath[] = [];

    if (rawTags.has("Peak") && !isHalfNamed) {
      portions.push(["Sign Portion", "Second Half"]);
    } else if (!rawTags.has("Peak") && !rawTags.has("Decan")) {
      portions.push(["Sign Portion", "Whole"]);
    }

    return [...portions, ...this.dignityPaths(rawTags)];
  }

  /** The values the shared and context maps give each raw tag, or a root named for a tag none knows. */
  private mappedPaths(rawTags: ReadonlySet<string>): AttributePath[] {
    const maps: AttributeMap[] = [
      this.attributeMapService.sharedAttributeMap,
      ...[...rawTags].flatMap((rawTag) => {
        const map = this.attributeMapService.contextAttributeMaps[rawTag];
        return map === undefined ? [] : [map];
      }),
    ];

    return [...rawTags].flatMap((rawTag) => {
      const known = maps.flatMap((map) =>
        Object.hasOwn(map, rawTag) ? [map[rawTag] ?? []] : [],
      );

      return known.length === 0 ? [[rawTag] as const] : known.flat();
    });
  }

  /** A season span's only yearly raw tag is its season, which makes it that season's Year Event. */
  private seasonSpanPaths(paths: readonly AttributePath[]): AttributePath[] {
    const season = paths.find(([field]) => field === "Season")?.[1];
    const isNamed = paths.some(
      ([field]) => field === "Year Event" || field === "Solar Apsis",
    );

    return season === undefined || isNamed
      ? []
      : [
          ["Event Type", "Solar Year"],
          ["Year Event", `${season} Season`],
          ["Year Division", "Quarters"],
        ];
  }

  /**
   * A boundary moment, an instant or a span, and how long a finite span lasts: the largest of `DURATION_UNITS` it reaches, Minutes for less.
   */
  private timePaths(event: ClassifiableEvent): AttributePath[] {
    const minutes = (event.end.valueOf() - event.start.valueOf()) / 60_000;

    if (event.tags.includes("Boundary")) {
      return [["Temporality", "Boundary"]];
    }

    if (minutes === 0) {
      return [["Temporality", "Perfective"]];
    }

    const unit = DURATION_UNITS.findLast(([, minimum]) => minutes >= minimum);

    return [
      ["Temporality", "Progressive"],
      ...(Number.isFinite(minutes)
        ? [["Duration", unit?.[0] ?? "Minutes"] as const]
        : []),
    ];
  }

  // 🌎 Public Methods

  /**
   * The key a node is found by among stored nodes: its parent and name, unique because names are unique among siblings.
   */
  public attributeNodeKey(parentId: null | string, name: string): string {
    return `${parentId ?? ""}\u0000${name}`;
  }

  /** The key a path is told apart by: its names, in order. */
  public attributePathKey(path: AttributePath): string {
    return path.join("\u0000");
  }

  /**
   * The values an event links to, each once; a raw tag no map knows becomes a root of its own.
   */
  public classifyEvent(event: ClassifiableEvent): AttributePath[] {
    const rawTags = new Set(event.tags);
    const mapped = this.mappedPaths(rawTags);

    return _.sortBy(
      _.uniqBy(
        [
          ...mapped,
          ...this.ingressPaths(rawTags),
          ...this.seasonSpanPaths(mapped),
          ...this.timePaths(event),
        ],
        (path) => this.attributePathKey(path),
      ),
      (path) => this.attributePathKey(path),
    );
  }
}
