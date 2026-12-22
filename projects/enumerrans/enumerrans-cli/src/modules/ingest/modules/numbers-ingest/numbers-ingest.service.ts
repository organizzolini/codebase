import { Injectable } from "@nestjs/common";

import {
  AliquotEdge,
  DivisorEdge,
  NumberEntity,
} from "@codebase/enumerrans-db";
import { LoggerService } from "@codebase/observability";

import { BATCH_SIZE } from "../../ingest.constants";

import { numberRows } from "./numbers-ingest.utilities";

import type { NumberRows } from "./numbers-ingest.types";
import type { SequenceCaps } from "@codebase/enumerrans-core";
import type {
  EntityManager,
  EntityTarget,
  ObjectLiteral,
  QueryDeepPartialEntity,
} from "typeorm";

/** Writes every number and its edges, computed under the given sequence caps. */
@Injectable()
export class NumbersIngestService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(NumbersIngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Inserts `items` in batches of `BATCH_SIZE`, so each statement's parameters stay bounded. */
  private async insertInBatches<Entity extends ObjectLiteral>(
    manager: EntityManager,
    target: EntityTarget<Entity>,
    items: readonly QueryDeepPartialEntity<Entity>[],
  ): Promise<void> {
    for (let index = 0; index < items.length; index += BATCH_SIZE) {
      await manager.insert(target, items.slice(index, index + BATCH_SIZE));
    }
  }

  // 🌎 Public Methods

  /** Computes every number from 1 to `maximum` under `caps`, with its tags and edges. */
  compute(maximum: number, caps: SequenceCaps): NumberRows {
    return numberRows(maximum, caps);
  }

  /** Empties the numbers and their edges, then reloads them through `manager`. */
  async write(manager: EntityManager, rows: NumberRows): Promise<void> {
    await manager.query("truncate numbers, divisor_edges, aliquot_edges");
    await this.insertInBatches(
      manager,
      NumberEntity,
      rows.numbers.map(({ row }) => row),
    );
    await this.insertInBatches(manager, DivisorEdge, [...rows.divisorEdges]);
    await this.insertInBatches(manager, AliquotEdge, [...rows.aliquotEdges]);
  }
}
