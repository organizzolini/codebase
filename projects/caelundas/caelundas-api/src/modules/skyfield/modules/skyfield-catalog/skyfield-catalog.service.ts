import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";

import { SkyfieldColorsService } from "./modules/skyfield-colors/skyfield-colors.service";
import { SkyfieldLinesService } from "./modules/skyfield-lines/skyfield-lines.service";

import type { SkyfieldConstellationEntity } from "../../skyfield.entities";
import type { SkyfieldStarEntity } from "../skyfield-sky/skyfield-sky.entities";
import type { SkyfieldCatalog } from "./skyfield-catalog.types";
import type { GraphQLData } from "@codebase/interface";
import type { OnModuleInit } from "@nestjs/common";

/**
 * Holds the stars, constellation figures and borders in memory, read once at
 * startup from the rows `caelundas-cli skyfield` ingests into Postgres, so no
 * request pays to query them.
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
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldLinesService: SkyfieldLinesService,
  ) {}

  // 🔐 Private Fields

  private loaded: SkyfieldCatalog | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Stars as they are served, brightest first. */
  private serveStars(
    stars: readonly Star[],
  ): GraphQLData<SkyfieldStarEntity>[] {
    return stars
      .map((star) => ({
        color: this.skyfieldColorsService.colorFromIndex(star.colorIndex),
        colorIndex: star.colorIndex,
        declinationDegrees: star.declinationDegrees,
        hipparcosNumber: star.hipparcosNumber,
        magnitude: star.magnitude,
        name: star.name,
        rightAscensionHours: star.rightAscensionHours,
      }))
      .toSorted((a, b) => a.magnitude - b.magnitude);
  }

  /** A constellation with the distinct stars of its figure. */
  private summarize({
    designation,
    edges = [],
    isZodiac,
    name,
  }: Constellation): GraphQLData<SkyfieldConstellationEntity> {
    const byNumber = new Map(
      edges
        .flatMap(({ source, target }) => [source, target])
        .filter((star) => star !== undefined)
        .map((star) => [star.hipparcosNumber, star]),
    );
    const stars = this.serveStars([...byNumber.values()]);

    return {
      brightestMagnitude: stars[0]?.magnitude,
      designation,
      edgeCount: edges.length,
      faintestMagnitude: stars.at(-1)?.magnitude,
      isZodiac,
      name,
      starCount: stars.length,
      stars,
    };
  }

  /** A constellation's figure, one line per edge with both its stars. */
  private traceFigure({
    designation,
    edges = [],
  }: Constellation): SkyfieldCatalog["segments"] {
    return edges.flatMap(({ source, target }) =>
      source === undefined || target === undefined
        ? []
        : [
            {
              designation,
              points: this.skyfieldLinesService.traceSegment(
                [source.rightAscensionHours, source.declinationDegrees],
                [target.rightAscensionHours, target.declinationDegrees],
              ),
            },
          ],
    );
  }

  /**
   * The loaded catalog, or an error before startup has read it.
   */
  public get catalog(): SkyfieldCatalog {
    if (this.loaded === undefined) {
      throw new Error("The skyfield catalog is not loaded yet");
    }

    return this.loaded;
  }

  // 🌎 Public Methods

  /**
   * Reads the database and computes everything no query changes.
   */
  public async onModuleInit(): Promise<void> {
    const [starRows, constellations, boundaries] = await Promise.all([
      this.starRepository.find(),
      this.constellationRepository.find({
        relations: { edges: { source: true, target: true } },
      }),
      this.constellationBoundaryRepository.find(),
    ]);
    const stars = this.serveStars(starRows);

    this.loaded = {
      boundaries: boundaries.map(
        ({ firstConstellationId, points, secondConstellationId }) => ({
          firstConstellationId,
          points: this.skyfieldLinesService.traceBorder(points),
          secondConstellationId,
        }),
      ),
      constellations: constellations.map((row) => this.summarize(row)),
      namedStars: stars.filter(({ name }) => name !== null),
      segments: constellations.flatMap((row) => this.traceFigure(row)),
      stars,
    };
  }
}
