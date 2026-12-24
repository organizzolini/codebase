import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { CHUNK_SIZE } from "../../ingest.constants";

import {
  ALIQUOT_EDGES_TABLE,
  DIVISOR_EDGES_TABLE,
  NUMBER_TAGS_TABLE,
  NUMBERS_TABLE,
} from "./numbers-ingest.constants";
import { chunkStatements, numberSource } from "./numbers-ingest.utilities";

import type { NumberSource } from "./numbers-ingest.types";
import type { EntityManager } from "typeorm";

/** Computes and writes every number with its tags and edges. */
@Injectable()
export class NumbersIngestService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(NumbersIngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds what every number up to `maximum` is computed from. */
  compute(maximum: number): NumberSource {
    return numberSource(maximum);
  }

  /** Makes the numbers, tags and edges match `source`, without blocking readers. */
  async write(
    manager: EntityManager,
    source: NumberSource,
    tagIds: ReadonlyMap<string, string>,
  ): Promise<void> {
    const { maximum } = source;
    // Edges before the numbers they reference.
    for (const { name, rangeColumn } of [
      ALIQUOT_EDGES_TABLE,
      DIVISOR_EDGES_TABLE,
      NUMBER_TAGS_TABLE,
      NUMBERS_TABLE,
    ]) {
      await manager.query(
        `delete from ${name} where ${rangeColumn} not between 1 and $1`,
        [maximum],
      );
    }

    for (let first = 1; first <= maximum; first += CHUNK_SIZE) {
      const last = Math.min(first + CHUNK_SIZE - 1, maximum);
      const statements = chunkStatements(source, tagIds, { first, last });
      for (const { parameters, sql } of statements) {
        await manager.query(sql, [...parameters]);
      }
    }
  }
}
