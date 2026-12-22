import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";
import { LoggerService } from "@codebase/observability";

import {
  CONSTELLATION_SAVE_CHUNK_SIZE,
  POSTGRES_MAXIMUM_PARAMETERS,
} from "../../caelundas-cli.constants";

import { SkyfieldRowsService } from "./modules/skyfield-rows/skyfield-rows.service";
import { SkyfieldSourcesService } from "./modules/skyfield-sources/skyfield-sources.service";

import type { SkyfieldFiles, SkyfieldRows } from "./skyfield.types";
import type { EntityManager, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * Rewrites the skyfield's tables, `stars`, `constellations`, the edges of
 * their figures and the borders between them, from the downloaded HYG catalog
 * and d3-celestial's constellations, figures and borders, in one transaction,
 * so a reader never sees a half-written sky. A constellation is saved with its
 * `edges`, which `ConstellationEdge` stores under its designation.
 */
@Injectable()
export class SkyfieldService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Star)
    private readonly starRepository: Repository<Star>,
    private readonly logger: LoggerService,
    private readonly skyfieldRowsService: SkyfieldRowsService,
    private readonly skyfieldSourcesService: SkyfieldSourcesService,
  ) {
    this.logger.setContext(SkyfieldService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
   * Replaces the stars, then each constellation with its edges, then the
   * borders that join the constellations.
   */
  private async replace(
    manager: EntityManager,
    rows: SkyfieldRows,
  ): Promise<void> {
    for (const target of [ConstellationBoundary, Constellation, Star]) {
      await manager.createQueryBuilder().delete().from(target).execute();
    }
    await this.insertInBatches(manager, Star, rows.stars);
    await manager.save(Constellation, rows.constellations, {
      chunk: CONSTELLATION_SAVE_CHUNK_SIZE,
    });
    await this.insertInBatches(manager, ConstellationBoundary, rows.boundaries);
  }

  // 🌎 Public Methods

  /**
   * Reads the four files, builds the rows and replaces the tables' rows
   * with them, returning what was written.
   */
  async ingest(files: SkyfieldFiles): Promise<SkyfieldRows> {
    const rows = this.skyfieldRowsService.buildSkyfieldRows(
      await this.skyfieldSourcesService.read(files),
    );

    await this.starRepository.manager.transaction(async (manager) =>
      this.replace(manager, rows),
    );
    this.logger.info("🌌 Ingested the skyfield", undefined, {
      boundaries: rows.boundaries.length,
      constellations: rows.constellations.length,
      edges: rows.constellations.reduce(
        (total, { edges }) => total + edges.length,
        0,
      ),
      stars: rows.stars.length,
    });

    return rows;
  }
}
