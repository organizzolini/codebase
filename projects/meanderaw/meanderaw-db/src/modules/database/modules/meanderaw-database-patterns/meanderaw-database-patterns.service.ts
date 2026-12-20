import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Characteristic } from "../characteristic/characteristic.entities";
import { MeanderCharacteristic } from "../characteristic/meander-characteristic.entities";
import { Meander } from "../meander/meander.entities";

import { MEANDER_READ_BATCH_SIZE } from "./meanderaw-database-patterns.constants";

import type {
  MeanderHolding,
  MeanderPatternShapeCount,
} from "./meanderaw-database-patterns.types";

/**
 * Reads pattern characteristic counts per shape and streams the meander rows
 * one pattern characteristic holds for in page order, each with its held
 * boolean characteristics.
 */
@Injectable()
export class MeanderawDatabasePatternsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The booleans each of `ids` holds, by meander id. */
  private async heldBooleans(
    ids: readonly string[],
  ): Promise<Map<string, Record<string, true>>> {
    const held: { key: string; meanderId: string }[] =
      await this.meanderRepository.query(
        `SELECT bridge.meander_id AS "meanderId", catalog.key
         FROM ${this.table(MeanderCharacteristic)} bridge
         JOIN ${this.table(Characteristic)} catalog ON catalog.id = bridge.characteristic_id
         WHERE bridge.meander_id = ANY($1) AND catalog.value_type = 'boolean'`,
        [ids],
      );
    const byMeander = new Map<string, Record<string, true>>();

    for (const { key, meanderId } of held) {
      byMeander.set(meanderId, { ...byMeander.get(meanderId), [key]: true });
    }

    return byMeander;
  }

  /** A table's schema-qualified, quoted name, for raw SQL. */
  private table(entity: new () => object): string {
    return this.meanderRepository.manager
      .getRepository(entity)
      .metadata.tablePath.split(".")
      .map((part) => `"${part}"`)
      .join(".");
  }

  // 🌎 Public Methods

  /** The rows one pattern holds for, `batchSize` at a time in page order, each with its held booleans. */
  async *patternRows(
    key: string,
    batchSize = MEANDER_READ_BATCH_SIZE,
  ): AsyncGenerator<MeanderHolding[]> {
    let after: Meander | undefined;

    do {
      const query = this.meanderRepository
        .createQueryBuilder("meander")
        .where(
          `EXISTS (
            SELECT 1 FROM ${this.table(MeanderCharacteristic)} bridge
            WHERE bridge.meander_id = meander.id
              AND bridge.characteristic_id = (SELECT id FROM ${this.table(Characteristic)} WHERE key = :key)
          )`,
          { key },
        )
        .orderBy("meander.rows")
        .addOrderBy("meander.columns")
        .addOrderBy("meander.code")
        .limit(batchSize);

      if (after !== undefined) {
        query.andWhere(
          "(meander.rows, meander.columns, meander.code) > (:rows, :columns, :code)",
          {
            code: after.code,
            columns: after.columns,
            rows: after.rows,
          },
        );
      }

      const batch = await query.getMany();
      const held = await this.heldBooleans(batch.map(({ id }) => id));

      after = batch.at(-1);

      if (after !== undefined) {
        yield batch.map((meander) =>
          Object.assign(meander, {
            characteristics: held.get(meander.id) ?? {},
          }),
        );
      }
    } while (after !== undefined);
  }

  /**
   * Counts the rows each of `keys` holds per shape, in one pass over the
   * bridge. Raw SQL, since the join spans three tables.
   */
  async patternShapeCounts(
    keys: readonly string[],
  ): Promise<MeanderPatternShapeCount[]> {
    const counted: {
      columns: string;
      count: string;
      key: string;
      rows: string;
    }[] = await this.meanderRepository.query(
      `SELECT catalog.key, meander.rows, meander.columns, COUNT(*) AS count
       FROM ${this.table(MeanderCharacteristic)} bridge
       JOIN ${this.table(Characteristic)} catalog ON catalog.id = bridge.characteristic_id
       JOIN ${this.table(Meander)} meander ON meander.id = bridge.meander_id
       WHERE catalog.key = ANY($1)
       GROUP BY catalog.key, meander.rows, meander.columns`,
      [keys],
    );

    // A raw row skips the entity's column transformers, and `pg` returns a
    // `bigint` as a string, so each number is converted here.
    return counted.map(({ columns, count, key, rows }) => ({
      columns: Number(columns),
      count: Number(count),
      key,
      rows: Number(rows),
    }));
  }
}
