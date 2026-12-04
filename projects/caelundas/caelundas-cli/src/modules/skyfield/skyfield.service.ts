// The stars come from the HYG database v4.1 (https://github.com/astronexus/HYG-Database),
// CC BY-SA 4.0, David Nash and the HYG contributors; the stored catalog is a
// derived work under the same license. The figures come from d3-celestial
// (https://github.com/ofrohn/d3-celestial), BSD-3-Clause, Olaf Frohn, after
// the IAU's constellation charts.

import { readFile } from "node:fs/promises";

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";
import { LoggerService } from "@codebase/observability";

import { POSTGRES_MAXIMUM_PARAMETERS } from "../../caelundas-cli.constants";

import {
  CATALOG_COLUMNS,
  CONSTELLATION_SAVE_CHUNK_SIZE,
  constellationsFileSchema,
  INDEX_BANDS_PER_DEGREE,
  linesFileSchema,
  MATCH_TOLERANCE_DEGREES,
  MAXIMUM_MAGNITUDE,
  MINIMUM_DECLINATION_DEGREES,
  MISSING_COLOR_INDEX,
  SkyfieldSourceError,
  SPLIT_CONSTELLATION_NAMES,
  ZODIAC_DESIGNATIONS,
} from "./skyfield.constants";

import type {
  CatalogStar,
  ConstellationEdgeRow,
  ConstellationFigureRow,
  ConstellationRow,
  SkyfieldFiles,
  SkyfieldRows,
  SkyfieldSources,
  StarIndex,
} from "./skyfield.types";
import type { EntityManager, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * Rewrites the skyfield's tables, `stars`, `constellations` and the edges of
 * their figures, from the downloaded HYG catalog and d3-celestial's
 * constellations and figures, in one transaction, so a reader never sees a
 * half-written sky. A constellation is saved with its `edges`, which
 * `ConstellationEdge` stores under its designation.
 */
@Injectable()
export class SkyfieldService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Star)
    private readonly stars: Repository<Star>,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SkyfieldService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Groups edges by their constellation's designation, in first-seen order. */
  private groupEdges(
    segments: readonly { designation: string; edge: ConstellationEdgeRow }[],
  ): Map<string, ConstellationEdgeRow[]> {
    const grouped = new Map<string, ConstellationEdgeRow[]>();

    for (const { designation, edge } of segments) {
      grouped.set(designation, [...(grouped.get(designation) ?? []), edge]);
    }

    return grouped;
  }

  /**
   * Inserts rows in batches under Postgres's parameter limit; a wide row,
   * binding more parameters, makes a smaller batch.
   */
  private async insertInBatches<Entity extends ObjectLiteral>(
    manager: EntityManager,
    target: EntityTarget<Entity>,
    rows: readonly Entity[],
  ): Promise<void> {
    const [first] = rows;

    if (first === undefined) {
      return;
    }

    const batchSize = Math.floor(
      POSTGRES_MAXIMUM_PARAMETERS / Object.keys(first).length,
    );

    for (let start = 0; start < rows.length; start += batchSize) {
      await manager.insert(target, rows.slice(start, start + batchSize));
    }
  }

  /**
   * The degrees between a star and a vertex, along the sky, close enough for
   * the small separations matching compares.
   */
  private measureSeparation(
    star: CatalogStar,
    [longitude, latitude]: readonly [number, number],
  ): number {
    const rightAscensionDegrees = ((longitude % 360) + 360) % 360;
    const across =
      ((((star.rightAscensionHours * 15 - rightAscensionDegrees) % 360) + 540) %
        360) -
      180;

    return Math.hypot(
      across * Math.cos((latitude * Math.PI) / 180),
      star.declinationDegrees - latitude,
    );
  }

  /**
   * Reads one catalog row; undefined for the Sun, an unnumbered or southern star,
   * or an unreadable row.
   */
  private readCatalogStar(fields: readonly string[]): CatalogStar | undefined {
    const [id, hipparcosNumber, ra, dec, mag, ci] = fields;
    const star = {
      colorIndex: ci === "" ? MISSING_COLOR_INDEX : Number(ci),
      declinationDegrees: Number(dec),
      hipparcosNumber:
        hipparcosNumber === "" ? Number.NaN : Number(hipparcosNumber),
      magnitude: Number(mag),
      rightAscensionHours: Number(ra),
    };

    if (
      id === "0" ||
      Object.values(star).some((value) => Number.isNaN(value))
    ) {
      return undefined;
    }

    return star.declinationDegrees < MINIMUM_DECLINATION_DEGREES
      ? undefined
      : this.roundStar(star);
  }

  /**
   * Replaces the stars, then each constellation with its edges.
   */
  private async replace(
    manager: EntityManager,
    rows: SkyfieldRows,
  ): Promise<void> {
    for (const target of [Constellation, Star]) {
      await manager.createQueryBuilder().delete().from(target).execute();
    }
    await this.insertInBatches(manager, Star, rows.stars);
    await manager.save(Constellation, rows.constellations, {
      chunk: CONSTELLATION_SAVE_CHUNK_SIZE,
    });
  }

  /**
   * Rounds a star to the precision the skyfield draws with.
   */
  private roundStar(star: CatalogStar): CatalogStar {
    return {
      colorIndex: Number(star.colorIndex.toFixed(2)),
      declinationDegrees: Number(star.declinationDegrees.toFixed(3)),
      hipparcosNumber: star.hipparcosNumber,
      magnitude: Number(star.magnitude.toFixed(1)),
      rightAscensionHours: Number(star.rightAscensionHours.toFixed(4)),
    };
  }

  /**
   * Splits one CSV line into fields, honoring double-quoted fields.
   */
  private splitCsvLine(line: string): string[] {
    const fields: string[] = [];
    let field = "";
    let quoted = false;

    for (const character of line) {
      if (character === '"') {
        quoted = !quoted;
      } else if (character === "," && !quoted) {
        fields.push(field);
        field = "";
      } else {
        field += character;
      }
    }

    return [...fields, field];
  }

  /**
   * The band of declination a position falls in, as the index groups stars.
   */
  private toBand(declinationDegrees: number): number {
    return Math.round(declinationDegrees * INDEX_BANDS_PER_DEGREE);
  }

  // 🌎 Public Methods

  /**
   * Builds the skyfield's rows from the three files: stars as bright as the eye
   * sees, plus any fainter one a figure joins.
   */
  public buildSkyfieldRows(sources: SkyfieldSources): SkyfieldRows {
    const catalog = this.parseStarCatalog(sources.stars);
    const edges = this.traceConstellationEdges(
      sources.lines,
      this.indexStars(catalog),
    );
    const joined = new Set<number>();
    const constellations: ConstellationFigureRow[] = [];

    for (const constellation of this.parseConstellations(
      sources.constellations,
    )) {
      const figure = edges.get(constellation.designation) ?? [];

      for (const { sourceNode, targetNode } of figure) {
        joined.add(sourceNode).add(targetNode);
      }
      constellations.push({ ...constellation, edges: figure });
    }

    return {
      constellations,
      stars: catalog.filter(
        (star) =>
          star.magnitude <= MAXIMUM_MAGNITUDE ||
          joined.has(star.hipparcosNumber),
      ),
    };
  }

  /**
   * The catalog star a vertex of a figure lies on, within the tolerance, or
   * nothing. A vertex is [right ascension, declination] in degrees.
   */
  public findStar(
    index: StarIndex,
    vertex: readonly [number, number],
  ): CatalogStar | undefined {
    const band = this.toBand(vertex[1]);
    const neighbors = [band - 1, band, band + 1].flatMap(
      (key) => index.get(key) ?? [],
    );
    const nearest = neighbors
      .map((star) => ({
        separation: this.measureSeparation(star, vertex),
        star,
      }))
      .toSorted((first, second) => first.separation - second.separation)
      .at(0);

    return nearest !== undefined &&
      nearest.separation <= MATCH_TOLERANCE_DEGREES
      ? nearest.star
      : undefined;
  }

  /**
   * Groups stars by declination band, for `findStar`.
   */
  public indexStars(stars: readonly CatalogStar[]): StarIndex {
    const index = new Map<number, CatalogStar[]>();

    for (const star of stars) {
      const band = this.toBand(star.declinationDegrees);

      const members = index.get(band) ?? [];

      members.push(star);
      index.set(band, members);
    }

    return index;
  }

  /**
   * Reads the three files, builds the rows and replaces the tables' rows
   * with them, returning what was written.
   */
  async ingest(files: SkyfieldFiles): Promise<SkyfieldRows> {
    const [constellations, lines, stars] = await Promise.all([
      readFile(files.constellations, "utf8"),
      readFile(files.lines, "utf8"),
      readFile(files.stars, "utf8"),
    ]);
    const rows = this.buildSkyfieldRows({ constellations, lines, stars });

    await this.stars.manager.transaction(async (manager) =>
      this.replace(manager, rows),
    );
    this.logger.info("🌌 Ingested the skyfield", undefined, {
      constellations: rows.constellations.length,
      edges: rows.constellations.reduce(
        (total, { edges }) => total + edges.length,
        0,
      ),
      stars: rows.stars.length,
    });

    return rows;
  }

  /**
   * Reads d3-celestial's constellations, marking the twelve of the zodiac. A
   * constellation drawn in two parts is one row, under its whole name.
   */
  public parseConstellations(text: string): ConstellationRow[] {
    const rows = new Map<string, ConstellationRow>();

    for (const feature of constellationsFileSchema.parse(JSON.parse(text))
      .features) {
      rows.set(feature.id, {
        designation: feature.id,
        isZodiac: ZODIAC_DESIGNATIONS.has(feature.id),
        name:
          SPLIT_CONSTELLATION_NAMES.get(feature.id) ?? feature.properties.name,
      });
    }

    return [...rows.values()];
  }

  /**
   * Reads the HYG CSV's Hipparcos-numbered stars at -45° or north, of any
   * magnitude; throws when a column is missing.
   */
  public parseStarCatalog(text: string): CatalogStar[] {
    const [header = "", ...lines] = text.split(/\r?\n/u);
    const names = this.splitCsvLine(header);
    const positions = CATALOG_COLUMNS.map((column) => names.indexOf(column));

    if (positions.includes(-1)) {
      throw new SkyfieldSourceError(
        `The star catalog lacks one of the columns ${CATALOG_COLUMNS.join(", ")}`,
      );
    }

    return lines.flatMap((line) => {
      const fields = this.splitCsvLine(line);
      const star = this.readCatalogStar(
        positions.map((position) => fields[position] ?? ""),
      );

      return star === undefined ? [] : [star];
    });
  }

  /**
   * Reads figures as segments between catalog stars by Hipparcos number,
   * grouped by constellation, dropping ends with no matching star and
   * duplicate segments.
   */
  public traceConstellationEdges(
    text: string,
    index: StarIndex,
  ): ReadonlyMap<string, ConstellationEdgeRow[]> {
    const segments = new Map<
      string,
      { designation: string; edge: ConstellationEdgeRow }
    >();

    for (const feature of linesFileSchema.parse(JSON.parse(text)).features) {
      for (const polyline of feature.geometry.coordinates) {
        const stars = polyline.map((vertex) => this.findStar(index, vertex));

        for (const [position, from] of stars.slice(0, -1).entries()) {
          const to = stars[position + 1];

          if (from !== undefined && to !== undefined && from !== to) {
            const key = [
              feature.id,
              ...[from.hipparcosNumber, to.hipparcosNumber].toSorted(
                (first, second) => first - second,
              ),
            ].join(":");

            segments.set(
              key,
              segments.get(key) ?? {
                designation: feature.id,
                edge: {
                  sourceNode: from.hipparcosNumber,
                  targetNode: to.hipparcosNumber,
                },
              },
            );
          }
        }
      }
    }

    return this.groupEdges([...segments.values()]);
  }
}
