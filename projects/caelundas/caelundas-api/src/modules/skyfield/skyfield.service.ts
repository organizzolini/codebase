import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";

import { SkyfieldInputService } from "./modules/skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "./modules/skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldSvgService } from "./modules/skyfield-svg/skyfield-svg.service";
import { SKYFIELD_CACHE_SIZE } from "./skyfield.constants";

import type { SkyfieldInput } from "./modules/skyfield-input/skyfield-input.entities";
import type {
  ParsedSkyfieldInput,
  Skyfield,
  SkyfieldCatalog,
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
    private readonly input: SkyfieldInputService,
    private readonly siderealTime: SkyfieldSiderealTimeService,
    private readonly svg: SkyfieldSvgService,
  ) {}

  // 🔐 Private Fields

  /** Built skies by snapped input, least recently used first. */
  private readonly cache = new Map<string, Skyfield>();

  private loaded: SkyfieldCatalog | undefined;

  // 🔑 Public Fields

  /**
   * Draws the sky for a snapped input.
   */
  private draw(input: ParsedSkyfieldInput): Skyfield {
    const { constellations, time, ...options } = input;

    return this.svg.build({
      ...options,
      constellationSegments: this.input.selectConstellationSegments(
        this.catalog.segments,
        constellations,
      ),
      localSiderealDegrees: this.siderealTime.startingDegrees(
        time,
        options.longitudeDegrees,
      ),
      stars: this.catalog.stars,
    });
  }

  // 🔏 Private Methods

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

    this.loaded = {
      segments: constellations.flatMap(({ edges = [], isZodiac, name }) =>
        edges.flatMap(({ source, target }) =>
          source === undefined || target === undefined
            ? []
            : [
                {
                  from: [source.rightAscensionHours, source.declinationDegrees],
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
        ])
        .toSorted((a, b) => a[2] - b[2]),
    };
  }
}
