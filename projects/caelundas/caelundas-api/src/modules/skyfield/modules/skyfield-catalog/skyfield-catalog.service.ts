import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";

import { SKYFIELD_CACHE_SIZE } from "../../skyfield.constants";
import { SkyfieldAspectsService } from "../skyfield-aspects/skyfield-aspects.service";
import { SkyfieldBodiesService } from "../skyfield-bodies/skyfield-bodies.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldSvgService } from "../skyfield-svg/skyfield-svg.service";

import type {
  ParsedSkyfieldInput,
  Skyfield,
  SkyfieldCatalog,
  SkyfieldConstellationStar,
  SkyfieldConstellationSummary,
  SkyfieldSignSubdivisions,
  SkyfieldWheelSelection,
  StarRow,
} from "../../skyfield.types";
import type { SkyfieldInput } from "../skyfield-input/skyfield-input.entities";
import type { GraphQLData } from "@codebase/interface";
import type { OnModuleInit } from "@nestjs/common";

/**
 * Serves the skyfield. It holds the stars and constellation figures in
 * memory, read once at startup from the rows `caelundas-cli skyfield`
 * ingests into Postgres, so no request pays to query them.
 */
@Injectable()
export class SkyfieldCatalogService implements OnModuleInit {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Star) private readonly starRepository: Repository<Star>,
    @InjectRepository(Constellation)
    private readonly constellationRepository: Repository<Constellation>,
    @InjectRepository(ConstellationBoundary)
    private readonly constellationBoundaryRepository: Repository<ConstellationBoundary>,
    private readonly skyfieldAspectsService: SkyfieldAspectsService,
    private readonly skyfieldBodiesService: SkyfieldBodiesService,
    private readonly skyfieldInputService: SkyfieldInputService,
    private readonly skyfieldSiderealTimeService: SkyfieldSiderealTimeService,
    private readonly skyfieldSvgService: SkyfieldSvgService,
  ) {}

  // 🔐 Private Fields

  /** Built skies by snapped input, least recently used first. */
  private readonly cache = new Map<string, Skyfield>();

  private loaded: SkyfieldCatalog | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Draws the sky for a snapped input using pure astronomical coordinates and geometric ecliptic divisions.
   */
  private draw(input: ParsedSkyfieldInput): Skyfield {
    const {
      aspects: requestedAspects,
      bodies: requestedBodies,
      boundaries,
      constellations,
      lines,
      showStars,
      signs: requestedSigns,
      time,
      wheel: requestedWheel,
      ...options
    } = input;
    const plottedBodies = this.skyfieldBodiesService.compute(
      time,
      requestedBodies,
    );
    const plottedAspects = this.skyfieldAspectsService.compute(
      plottedBodies,
      requestedAspects,
    );
    const built = this.skyfieldSvgService.build({
      ...options,
      aspects: plottedAspects,
      bodies: plottedBodies,
      constellationBoundaries: boundaries
        ? this.skyfieldInputService.selectConstellationBoundaries(
            this.catalog.boundaries,
            constellations,
          )
        : [],
      constellationSegments: lines
        ? this.skyfieldInputService.selectConstellationSegments(
            this.catalog.segments,
            constellations,
          )
        : [],
      localSiderealDegrees: this.skyfieldSiderealTimeService.startingDegrees(
        time,
        options.longitudeDegrees,
      ),
      showStars,
      signs: requestedSigns,
      signSubdivisions: this.parseSignSubdivisions(requestedSigns),
      stars: showStars ? this.catalog.stars : [],
      wheel: this.parseWheel(requestedWheel),
    });

    return {
      ...built,
      constellations: this.catalog.constellations,
      namedStars: this.catalog.namedStars,
    };
  }

  /** Extracts optional `decans` and `halves` flags from requested `signs` tokens. */
  private parseSignSubdivisions(
    tokens: readonly string[],
  ): SkyfieldSignSubdivisions {
    const set = new Set(tokens);

    return {
      decans: set.has("decans"),
      halves: set.has("halves"),
    };
  }

  /** Parses Wheel of the Year geometry tokens (`quarters`, `eighths`, `hexadecans`, `intervals`, `helios`, season). */
  private parseWheel(tokens: readonly string[]): SkyfieldWheelSelection {
    const set = new Set(tokens);
    const activeSeason = ["spring", "summer", "autumn", "winter"].find((s) =>
      set.has(s),
    );

    return {
      activeSeason,
      eighths: set.has("eighths") || set.has("all"),
      helios: set.has("helios") || set.has("all"),
      hexadecans: set.has("hexadecans"),
      intervals: set.has("intervals") || set.has("all"),
      quarters:
        set.has("quarters") || set.has("all") || activeSeason !== undefined,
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
    const snapped = this.skyfieldInputService.snap(
      this.skyfieldInputService.parse(input),
    );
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
   * Reads the stars, constellation figures and borders from the database, and sorts
   * the stars brightest first, which is the order the builder draws them in.
   */
  public async onModuleInit(): Promise<void> {
    const [stars, constellations, boundaries] = await Promise.all([
      this.starRepository.find(),
      this.constellationRepository.find({
        relations: { edges: { source: true, target: true } },
      }),
      this.constellationBoundaryRepository.find(),
    ]);
    const byDesignation = new Map(
      constellations.map((constellation) => [
        constellation.designation,
        { name: constellation.name, zodiac: constellation.isZodiac },
      ]),
    );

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
                name: endpoint.name,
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
      boundaries: boundaries.flatMap(
        ({ firstConstellationId, points, secondConstellationId }) => {
          const first = byDesignation.get(firstConstellationId);
          const second = byDesignation.get(secondConstellationId);

          return first === undefined || second === undefined
            ? []
            : [{ first, points, second }];
        },
      ),
      constellations: summaries,
      namedStars: stars
        .filter(({ name }) => name !== null)
        .toSorted((a, b) => a.magnitude - b.magnitude),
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
          star.name,
        ])
        .toSorted((a, b) => a[2] - b[2]),
    };
  }
}
