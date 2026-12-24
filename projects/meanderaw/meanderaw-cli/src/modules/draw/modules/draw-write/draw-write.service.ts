import { Inject, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import {
  AggregateMarker,
  Meander,
  MeanderCharacteristic,
  MeanderTag,
  Tag,
  TagTree,
  View,
} from "@codebase/meanderaw-db";

import { TAG_EDGE_ENTITY } from "../../../tags/tags.constants";

import type { NumberedMeander } from "../draw-run/modules/draw-enumeration/draw-enumeration.types";
import type { EntityManager, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * A draw's SQL over the rows it replaces and writes, all but `vacuum` in the
 * caller's transaction. Deleting keeps the old rows readable until it commits.
 */
@Injectable()
export class DrawWriteService {
  // 🏗 Dependency Injection

  constructor(@Inject(DataSource) private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Links each meander to its tags, `tagIds` in step with `meanders`. */
  private async insertLinks(
    manager: EntityManager,
    meanders: readonly Pick<NumberedMeander, "number">[],
    tagIds: readonly (readonly (null | number)[])[],
  ): Promise<void> {
    await manager.query(
      `INSERT INTO ${this.table(MeanderTag, manager)} (meander_number, tag_id)
       SELECT * FROM unnest($1::bigint[], $2::bigint[])`,
      [
        meanders.flatMap(({ number }, index) =>
          (tagIds[index] ?? []).map(() => number),
        ),
        tagIds.flat(),
      ],
    );
  }

  /** Writes the meanders' own rows. */
  private async insertMeanders(
    manager: EntityManager,
    meanders: readonly NumberedMeander[],
  ): Promise<void> {
    const fields = meanders.map((meander) => [
      meander.number,
      meander.code,
      meander.columns,
      meander.rows,
      meander.repeats,
      meander.lattice,
      meander.isHardcoded,
      // As TypeORM's `simple-array` stores it.
      meander.symmetricalCodes.join(","),
    ]);

    await manager.query(
      `INSERT INTO ${this.table(Meander, manager)}
         (number, code, "columns", "rows", repeats, lattice, is_hardcoded, symmetrical_codes)
       SELECT * FROM unnest($1::bigint[], $2::text[], $3::bigint[], $4::bigint[],
         $5::bigint[], $6::text[], $7::boolean[], $8::text[])`,
      // One array a column, as `unnest` reads them.
      Array.from({ length: 8 }, (_, column) =>
        fields.map((row) => row[column]),
      ),
    );
  }

  /** An entity's table, as SQL names it. */
  private table(
    entity: EntityTarget<ObjectLiteral>,
    manager: DataSource | EntityManager = this.dataSource,
  ): string {
    return manager.getRepository(entity).metadata.tablePath;
  }

  // 🌎 Public Methods

  /**
   * Deletes the meanders, their links and characteristics, and the marker
   * that says the count tables are current.
   */
  async clear(manager: EntityManager): Promise<void> {
    for (const entity of [
      MeanderCharacteristic,
      Meander,
      MeanderTag,
      AggregateMarker,
    ]) {
      await manager.query(`DELETE FROM ${this.table(entity, manager)}`);
    }
  }

  /** Drops the value tags nothing links to. */
  async dropUnusedValueTags(manager: EntityManager): Promise<void> {
    await manager.query(
      `DELETE FROM ${this.table(Tag, manager)} AS tag
       WHERE tag.value IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM ${this.table(MeanderTag, manager)} AS link
         WHERE link.tag_id = tag.id
       )`,
    );
  }

  /**
   * Drops the value tags nothing links to, and has the next meander numbered
   * after the `last` one. Both roll back with the draw, unlike `setval`.
   */
  async finish(manager: EntityManager, last: number): Promise<void> {
    await this.dropUnusedValueTags(manager);
    const [sequence] = await manager.query<{ name: string }[]>(
      `SELECT pg_get_serial_sequence($1, 'number') AS name`,
      [this.table(Meander, manager)],
    );
    // Takes no parameters; both parts come from the database and a count.
    await manager.query(
      `ALTER SEQUENCE ${sequence?.name} RESTART WITH ${Math.trunc(last) + 1}`,
    );
  }

  /** Writes a batch's meanders, then links each to its tags. */
  async insert(
    manager: EntityManager,
    meanders: readonly NumberedMeander[],
    tagIds: readonly (readonly (null | number)[])[],
  ): Promise<void> {
    await this.insertMeanders(manager, meanders);
    await this.insertLinks(manager, meanders, tagIds);
  }

  /** Replaces one meander's links, pattern links included, with `tagIds`. */
  async relink(
    manager: EntityManager,
    meander: Pick<NumberedMeander, "number">,
    tagIds: readonly (null | number)[],
  ): Promise<void> {
    await manager.query(
      `DELETE FROM ${this.table(MeanderTag, manager)} WHERE meander_number = $1`,
      [meander.number],
    );
    await this.insertLinks(manager, [meander], [tagIds]);
  }

  /** Reclaims the replaced rows and refreshes statistics, after the commit. */
  async vacuum(): Promise<void> {
    const tables = [
      Meander,
      MeanderTag,
      Tag,
      TAG_EDGE_ENTITY,
      TagTree,
      View,
      MeanderCharacteristic,
      AggregateMarker,
    ].map((entity) => this.table(entity));

    await this.dataSource.query(`VACUUM (ANALYZE) ${tables.join(", ")}`);
  }
}
