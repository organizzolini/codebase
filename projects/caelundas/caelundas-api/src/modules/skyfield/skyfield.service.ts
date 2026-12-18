import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Body, EquatorFromVector, GeoVector } from "astronomy-engine";
import { Repository } from "typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";

import { SkyfieldAspectsService } from "./modules/skyfield-aspects/skyfield-aspects.service";
import { SkyfieldInputService } from "./modules/skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "./modules/skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldSvgService } from "./modules/skyfield-svg/skyfield-svg.service";
import {
  OBLIQUITY_DEGREES,
  RADIANS_PER_DEGREE,
  SKYFIELD_BODIES,
  SKYFIELD_CACHE_SIZE,
  ZODIAC_SIGNS,
} from "./skyfield.constants";

import type { SkyfieldInput } from "./modules/skyfield-input/skyfield-input.entities";
import type {
  ParsedSkyfieldInput,
  Skyfield,
  SkyfieldBodyPlacement,
  SkyfieldCatalog,
  SkyfieldConstellationStar,
  SkyfieldConstellationSummary,
  StarRow,
} from "./skyfield.types";
import type { GraphQLData } from "@codebase/interface";
import type { OnModuleInit } from "@nestjs/common";

/**
 * Serves the skyfield. It holds the stars and constellation figures in
 * memory, read once at startup from the rows `caelundas-cli skyfield`
 * ingests into Postgres, so no request pays to query them.
 */
@Injectable()
export class SkyfieldService implements OnModuleInit {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Star) private readonly starRepository: Repository<Star>,
    @InjectRepository(Constellation)
    private readonly constellationRepository: Repository<Constellation>,
    private readonly aspects: SkyfieldAspectsService,
    private readonly input: SkyfieldInputService,
    private readonly siderealTime: SkyfieldSiderealTimeService,
    private readonly svg: SkyfieldSvgService,
  ) {}

  // 🔐 Private Fields

  private readonly astronomyBodyBySlug: Readonly<Record<string, Body>> = {
    jupiter: Body.Jupiter,
    mars: Body.Mars,
    mercury: Body.Mercury,
    moon: Body.Moon,
    neptune: Body.Neptune,
    pluto: Body.Pluto,
    saturn: Body.Saturn,
    sun: Body.Sun,
    uranus: Body.Uranus,
    venus: Body.Venus,
  };

  /** Built skies by snapped input, least recently used first. */
  private readonly cache = new Map<string, Skyfield>();

  private loaded: SkyfieldCatalog | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Computes geocentric sky positions for the requested bodies at `time`.
   */
  private computeBodies(
    time: Date,
    requested: readonly string[],
  ): SkyfieldBodyPlacement[] {
    if (requested.length === 0) {
      return [];
    }

    const wanted = new Set(requested);
    const definitions = wanted.has("all")
      ? SKYFIELD_BODIES
      : SKYFIELD_BODIES.filter((definition) => wanted.has(definition.slug));
    const obliquityRadians = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;

    return definitions.flatMap((definition) => {
      const astronomyBody = this.astronomyBodyBySlug[definition.slug];

      if (astronomyBody === undefined) {
        return [];
      }

      const vector = GeoVector(astronomyBody, time, true);
      const equatorial = EquatorFromVector(vector);
      const rightAscensionRadians = equatorial.ra * 15 * RADIANS_PER_DEGREE;
      const declinationRadians = equatorial.dec * RADIANS_PER_DEGREE;
      const eclipticY =
        Math.cos(declinationRadians) *
          Math.sin(rightAscensionRadians) *
          Math.cos(obliquityRadians) +
        Math.sin(declinationRadians) * Math.sin(obliquityRadians);
      const eclipticX =
        Math.cos(declinationRadians) * Math.cos(rightAscensionRadians);
      const rawLongitude = (Math.atan2(eclipticY, eclipticX) * 180) / Math.PI;
      const eclipticLongitudeDegrees = ((rawLongitude % 360) + 360) % 360;
      const signIndex = Math.floor(eclipticLongitudeDegrees / 30) % 12;
      const sign = ZODIAC_SIGNS[signIndex] ?? ZODIAC_SIGNS[0];

      return [
        {
          color: definition.color,
          declinationDegrees: equatorial.dec,
          eclipticLongitudeDegrees,
          glyph: definition.glyph,
          name: definition.name,
          radius: definition.radius,
          rightAscensionHours: equatorial.ra,
          signDegrees: eclipticLongitudeDegrees % 30,
          signName: sign?.name ?? "Aries",
          slug: definition.slug,
        },
      ];
    });
  }

  /**
   * Draws the sky for a snapped input.
   */
  private draw(input: ParsedSkyfieldInput): Skyfield {
    const {
      aspects: requestedAspects,
      bodies: requestedBodies,
      constellations,
      showStars,
      time,
      ...options
    } = input;
    const bodies = this.computeBodies(time, requestedBodies);
    const aspects = this.aspects.compute(bodies, requestedAspects);
    const built = this.svg.build({
      ...options,
      aspects,
      bodies,
      constellationSegments: this.input.selectConstellationSegments(
        this.catalog.segments,
        constellations,
      ),
      localSiderealDegrees: this.siderealTime.startingDegrees(
        time,
        options.longitudeDegrees,
      ),
      showStars,
      stars: showStars ? this.catalog.stars : [],
    });

    return {
      ...built,
      constellations: this.catalog.constellations,
    };
  }

  /**
   * The loaded catalog, its stars brightest first.
   */
  public get catalog(): SkyfieldCatalog {
    if (this.loaded === undefined) {
      throw new Error("The skyfield catalog is not loaded yet");
    }

    return this.loaded;
  }

  // 🌎 Public Methods

  /**
   * Builds the sky for a query from memory, caching by snapped input.
   */
  public build(input: GraphQLData<SkyfieldInput>): Skyfield {
    const snapped = this.input.snap(this.input.parse(input));
    const key = JSON.stringify(snapped);
    const cached = this.cache.get(key);

    if (cached !== undefined) {
      this.cache.delete(key);
      this.cache.set(key, cached);

      return cached;
    }

    const built = this.draw(snapped);

    this.cache.set(key, built);

    if (this.cache.size > SKYFIELD_CACHE_SIZE) {
      this.cache.delete(this.cache.keys().next().value ?? key);
    }

    return built;
  }

  /**
   * Reads the stars and constellation figures from the database, and sorts
   * the stars brightest first, which is the order the builder draws them in.
   */
  public async onModuleInit(): Promise<void> {
    const [stars, constellations] = await Promise.all([
      this.starRepository.find(),
      this.constellationRepository.find({
        relations: { edges: { source: true, target: true } },
      }),
    ]);

    const summaries: SkyfieldConstellationSummary[] = constellations.map(
      ({ designation, edges = [], isZodiac, name }) => {
        const starMap = new Map<number, SkyfieldConstellationStar>();

        for (const edge of edges) {
          for (const endpoint of [edge.source, edge.target]) {
            if (endpoint !== undefined) {
              starMap.set(endpoint.hipparcosNumber, {
                colorIndex: endpoint.colorIndex,
                declinationDegrees: endpoint.declinationDegrees,
                hipparcosNumber: endpoint.hipparcosNumber,
                magnitude: endpoint.magnitude,
                rightAscensionHours: endpoint.rightAscensionHours,
              });
            }
          }
        }

        const uniqueStars = [...starMap.values()].toSorted(
          (a, b) => a.magnitude - b.magnitude,
        );

        return {
          brightestMagnitude: uniqueStars[0]?.magnitude,
          designation,
          edgeCount: edges.length,
          faintestMagnitude: uniqueStars.at(-1)?.magnitude,
          isZodiac,
          name,
          starCount: uniqueStars.length,
          stars: uniqueStars,
        };
      },
    );

    this.loaded = {
      constellations: summaries,
      segments: constellations.flatMap(
        ({ designation, edges = [], isZodiac, name }) =>
          edges.flatMap(({ source, target }) =>
            source === undefined || target === undefined
              ? []
              : [
                  {
                    designation,
                    from: [
                      source.rightAscensionHours,
                      source.declinationDegrees,
                    ],
                    name,
                    to: [target.rightAscensionHours, target.declinationDegrees],
                    zodiac: isZodiac,
                  },
                ],
          ),
      ),
      stars: stars
        .map((star): StarRow => [
          star.rightAscensionHours,
          star.declinationDegrees,
          star.magnitude,
          star.colorIndex,
          star.hipparcosNumber,
        ])
        .toSorted((a, b) => a[2] - b[2]),
    };
  }
}
