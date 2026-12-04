import { readFile } from "node:fs/promises";

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Constellation, Star } from "@codebase/caelundas-db";
import { LoggerService } from "@codebase/observability";

import { POSTGRES_MAXIMUM_PARAMETERS } from "../../caelundas-cli.constants";

import { CONSTELLATION_SAVE_CHUNK_SIZE } from "./skyfield.constants";
import { buildSkyfieldRows } from "./skyfield.utilities";

import type { SkyfieldFiles, SkyfieldRows } from "./skyfield.types";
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

  // 🌎 Public Methods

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
    const rows = buildSkyfieldRows({ constellations, lines, stars });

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
}
