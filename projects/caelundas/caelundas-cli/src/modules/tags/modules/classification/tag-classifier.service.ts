import { Inject, Injectable } from "@nestjs/common";

import {
  bodyFromDisplayName,
  isSign,
} from "../../../caelundas/caelundas.types";
import {
  DURATION_UNITS,
  SIGNS_BY_DIGNITY_BY_PLANET,
} from "../../tag-dimensions.constants";
import {
  CONTEXT_TAG_MAPS,
  ECLIPSE_TYPE_NAMES,
  SHARED_TAG_MAP,
} from "../../tag-map.constants";
import { TAG_ROOT } from "../../tags.constants";
import { TagsService } from "../../tags.service";

import type { ClassifiableEvent, TagMap, TagPath } from "../../tags.types";

/**
 * Classifies an event's raw tags into the tree paths it links to.
 */
@Injectable()
export class TagClassifierService {
  // 🏗 Dependency Injection

  constructor(@Inject(TagsService) private readonly tagsService: TagsService) {}

  // 🔏 Private Methods

  /**
   * The dignity of a traditional planet in the sign an ingress names: the strongest listing dignity, or peregrine.
   */
  private dignityPaths(rawTags: ReadonlySet<string>): TagPath[] {
    const planet = [...rawTags]
      .map((rawTag) => bodyFromDisplayName(rawTag))
      .find((body) => body !== undefined && body in SIGNS_BY_DIGNITY_BY_PLANET);
    const sign = [...rawTags]
      .map((rawTag) => rawTag.toLowerCase())
      .find((name) => isSign(name));
    const dignities =
      planet === undefined ? undefined : SIGNS_BY_DIGNITY_BY_PLANET[planet];

    if (dignities === undefined || sign === undefined || !isSign(sign)) {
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
   * Drops repeated paths and every path another one runs through, as the
   * deeper path carries its ancestors already, and sorts what is left.
   */
  private pruneAncestorPaths(paths: readonly TagPath[]): TagPath[] {
    const byKey = new Map(
      paths.map((path) => [this.tagsService.tagPathKey(path), path]),
    );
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
    const maps = [
      SHARED_TAG_MAP,
      ...[...rawTags].flatMap((rawTag) => {
        const map = CONTEXT_TAG_MAPS[rawTag];
        return map === undefined ? [] : [map];
      }),
    ];

    // Daylight and night are times of day, not twilights, though a twilight tag marks them.
    const isDayOrNight = rawTags.has("Daylight") || rawTags.has("Night");
    const twilight = this.tagsService.tagPathKey([TAG_ROOT.daily, "Twilight"]);

    return this.pruneAncestorPaths([
      ...[...rawTags]
        .flatMap((rawTag) => this.mapRawTag(rawTag, maps))
        .filter(
          (path) =>
            !isDayOrNight || this.tagsService.tagPathKey(path) !== twilight,
        ),
      ...this.ingressPaths(rawTags),
      ...this.eclipsePaths(rawTags),
      ...this.durationPaths(event),
      [
        TAG_ROOT.temporality,
        this.isInstant(event) ? "Perfective" : "Progressive",
      ],
    ]);
  }
}
