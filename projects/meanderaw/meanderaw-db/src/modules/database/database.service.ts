import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  CHARACTERISTIC_INSERT_CHUNK_SIZE,
  MEANDER_INSERT_CHUNK_SIZE,
  MEANDER_WRITE_LOCK_KEY,
  UnknownCharacteristicError,
} from "./database.constants";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { MeanderCharacteristic } from "./modules/characteristic/meander-characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";
import { AggregateMarker } from "./modules/meanderaw-database-aggregates/meanderaw-database-aggregates.entities";

import type { CharacteristicRecord } from "./modules/characteristic/characteristic.types";
import type { MeanderRecord } from "./modules/meander/meander.types";
import type { EntityManager } from "typeorm";
import type { ColumnMetadata } from "typeorm/metadata/ColumnMetadata.js";

/**
 * Persists meanders to the Postgres database `MEANDERAW_POSTGRES_DATABASE` names,
 * the one seam between the rendering pipeline and TypeORM. A meander's
 * attributes are bridge rows, one per true boolean or number above 0,
 * keyed by the catalog; a missing row reads as 0 or false.
 */
@Injectable()
export class DatabaseService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
    @InjectRepository(Characteristic)
    private readonly characteristicRepository: Repository<Characteristic>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Deletes the marker, after a write, so readers count from the meanders until the next rebuild. */
  private async invalidateAggregates(manager: EntityManager): Promise<void> {
    await manager.getRepository(AggregateMarker).deleteAll();
  }

  /**
   * One record's value for one column, as the database stores it. An omitted
   * column takes its default.
   */
  private persistentValue(
    record: MeanderRecord,
    column: ColumnMetadata,
  ): unknown {
    const value: unknown = column.getEntityValue(record);

    if (value === undefined) {
      return column.default;
    }

    return this.meanderRepository.manager.dataSource.driver.preparePersistentValue(
      value,
      column,
    );
  }

  /** A table path's parts, quoted, for raw SQL. */
  private quoted(tablePath = ""): string {
    return tablePath
      .split(".")
      .map((part) => `"${part}"`)
      .join(".");
  }

  /** A table's schema-qualified, quoted name, for raw SQL. */
  private table(entity: new () => object): string {
    return this.quoted(
      this.meanderRepository.manager.getRepository(entity).metadata.tablePath,
    );
  }

  /**
   * Writes the bridge rows for meanders just inserted, found by Code, in
   * chunks of parallel arrays. Throws when a key has no catalog row.
   */
  private async writeCharacteristics(
    manager: EntityManager,
    records: readonly Pick<MeanderRecord, "attributes" | "code">[],
  ): Promise<void> {
    const registered = await manager.getRepository(Characteristic).find({
      order: { key: "ASC" },
      select: { key: true },
    });
    const known = new Set(registered.map(({ key }) => key));
    const rows = records.flatMap(({ attributes, code }) =>
      Object.entries(attributes).map(([key, value]) => ({
        code,
        key,
        value: value === true ? 1 : value,
      })),
    );
    const unknown = rows.find(({ key }) => !known.has(key));

    if (unknown !== undefined) {
      throw new UnknownCharacteristicError(unknown.key);
    }

    for (
      let start = 0;
      start < rows.length;
      start += CHARACTERISTIC_INSERT_CHUNK_SIZE
    ) {
      const chunk = rows.slice(start, start + CHARACTERISTIC_INSERT_CHUNK_SIZE);

      await manager.query(
        `INSERT INTO ${this.table(MeanderCharacteristic)} (meander_id, characteristic_id, value)
         SELECT meander.id, catalog.id, written.value
         FROM unnest($1::text[], $2::text[], $3::double precision[]) AS written(code, key, value)
         JOIN ${this.table(Meander)} meander ON meander.code = written.code
         JOIN ${this.table(Characteristic)} catalog ON catalog.key = written.key`,
        [
          chunk.map(({ code }) => code),
          chunk.map(({ key }) => key),
          chunk.map(({ value }) => value),
        ],
      );
    }
  }

  // 🌎 Public Methods

  /** Truncates the meanders and their links in one statement. The catalogs stay. */
  async clear(): Promise<void> {
    const links = this.meanderRepository.metadata.manyToManyRelations.map(
      (relation) => this.quoted(relation.junctionEntityMetadata?.tablePath),
    );
    await this.meanderRepository.query(
      `TRUNCATE TABLE ${[...links, this.table(MeanderCharacteristic), this.table(Meander), this.table(AggregateMarker)].join(", ")}`,
    );
  }

  /**
   * Runs `work` in a transaction holding the meander writers' lock, so a second
   * writer waits for the first rather than failing on its rows.
   */
  async inWriteTransaction<Result>(
    work: (manager: EntityManager) => Promise<Result>,
  ): Promise<Result> {
    return this.meanderRepository.manager.transaction(async (manager) => {
      // The lock lives and dies with the transaction, so it survives a pooler.
      await manager.query(
        `SELECT pg_advisory_xact_lock(${String(MEANDER_WRITE_LOCK_KEY)})`,
      );

      return work(manager);
    });
  }

  /**
   * Writes one meander and its bridge rows, within a given manager's
   * transaction. A Code already held is refused.
   */
  async save(
    record: MeanderRecord,
    within: EntityManager = this.meanderRepository.manager,
  ): Promise<Meander> {
    const { attributes, ...row } = record;

    return within.transaction(async (manager) => {
      const meander = await manager.save(Meander, row);

      await this.writeCharacteristics(manager, [
        { attributes, code: record.code },
      ]);
      await this.invalidateAggregates(manager);

      return meander;
    });
  }

  /** Writes meander rows and bridge rows in one transaction, chunked. A duplicate Code rejects the batch. */
  async saveAll(records: readonly MeanderRecord[]): Promise<number> {
    const { columns } = this.meanderRepository.metadata;
    // A generated column, or one whose default is a SQL expression such as
    // `id`'s `uuidv7()`, is the database's to fill rather than the row's.
    const written = columns.filter(
      (column) => !column.isGenerated && typeof column.default !== "function",
    );
    const table = this.table(Meander);
    const names = written.map(({ databaseName }) => `"${databaseName}"`);

    await this.meanderRepository.manager.transaction(async (manager) => {
      for (
        let start = 0;
        start < records.length;
        start += MEANDER_INSERT_CHUNK_SIZE
      ) {
        const chunk = records.slice(start, start + MEANDER_INSERT_CHUNK_SIZE);
        const parameters = chunk.flatMap((record) =>
          written.map((column) => this.persistentValue(record, column)),
        );
        const rows = chunk.map(
          (_record, row) =>
            `(${written.map((_column, column) => `$${row * written.length + column + 1}`).join(", ")})`,
        );

        await manager.query(
          `INSERT INTO ${table} (${names.join(", ")}) VALUES ${rows.join(", ")}`,
          parameters,
        );
        await this.writeCharacteristics(manager, chunk);
      }

      await this.invalidateAggregates(manager);
    });

    return records.length;
  }

  /**
   * Makes the catalog hold exactly `entries`, within a given manager's
   * transaction. Bridge rows cascade with a dropped key.
   */
  async syncCharacteristics(
    entries: readonly CharacteristicRecord[],
    within: EntityManager = this.characteristicRepository.manager,
  ): Promise<void> {
    const keys = entries.map(({ key }) => key);

    await within.transaction(async (manager) => {
      const held = await manager
        .getRepository(Characteristic)
        .find({ order: { key: "ASC" }, select: { key: true } });
      const heldKeys = new Set(held.map((row) => row.key));

      // An upsert burns an identity value per row even when the row exists, so
      // only a key the catalog lacks is inserted.
      await manager.insert(
        Characteristic,
        entries.filter(({ key }) => !heldKeys.has(key)),
      );

      for (const entry of entries.filter(({ key }) => heldKeys.has(key))) {
        await manager.update(Characteristic, { key: entry.key }, entry);
      }
      await manager
        .createQueryBuilder()
        .delete()
        .from(Characteristic)
        .where("NOT (key = ANY(:keys))", { keys })
        .execute();
      await this.invalidateAggregates(manager);
    });
  }
}
