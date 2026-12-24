import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  AggregateMarker,
  Attribute,
  AttributeExpression,
  Meander,
  MeanderCharacteristic,
} from "@codebase/meanderaw-db";

import type { LinkedRecord, MeanderLinks } from "./draw-write.types";
import type { EntityManager, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * A draw's bulk writes over the rows it replaces and writes, all but `vacuum`
 * in the caller's transaction. Deleting keeps the old rows readable until it commits.
 */
@Injectable()
export class DrawWriteService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Links each meander to its attributes. */
  private async insertLinks(
    manager: EntityManager,
    links: readonly MeanderLinks[],
  ): Promise<void> {
    await manager.query(
      `INSERT INTO ${this.linkTable()} (meander_id, attribute_id)
       SELECT * FROM unnest($1::uuid[], $2::uuid[])`,
      [
        links.flatMap(({ attributeIds, meanderId }) =>
          attributeIds.map(() => meanderId),
        ),
        links.flatMap(({ attributeIds }) => attributeIds),
      ],
    );
  }

  /** Writes the meanders' own rows, and returns their ids by Code. */
  private async insertMeanders(
    manager: EntityManager,
    records: readonly LinkedRecord[],
  ): Promise<ReadonlyMap<string, string>> {
    const fields = records.map(({ meander }) => [
      meander.code,
      meander.columns,
      meander.rows,
      meander.repeats,
      meander.lattice,
      meander.isHardcoded,
      // As TypeORM's `simple-array` stores it.
      meander.symmetricalCodes.join(","),
    ]);
    const inserted = await manager.query<{ code: string; id: string }[]>(
      `WITH inserted AS (
         INSERT INTO ${this.table(Meander, manager)}
           (code, "columns", "rows", repeats, lattice, is_hardcoded, symmetrical_codes)
         SELECT * FROM unnest($1::text[], $2::bigint[], $3::bigint[],
           $4::bigint[], $5::text[], $6::boolean[], $7::text[])
         RETURNING id, code
       )
       SELECT id, code FROM inserted ORDER BY code`,
      // One array a column, as `unnest` reads them.
      Array.from({ length: 7 }, (_, column) =>
        fields.map((row) => row[column]),
      ),
    );

    return new Map(inserted.map(({ code, id }) => [code, id]));
  }

  /** The junction table of the `Meander.attributes` relation. */
  private linkTable(): string {
    const relation =
      this.meanderRepository.metadata.findRelationWithPropertyPath(
        "attributes",
      );

    return String(relation?.junctionEntityMetadata?.tablePath);
  }

  /** An entity's table, as SQL names it. */
  private table(
    entity: EntityTarget<ObjectLiteral>,
    manager: EntityManager = this.meanderRepository.manager,
  ): string {
    return manager.getRepository(entity).metadata.tablePath;
  }

  // 🌎 Public Methods

  /**
   * Deletes the meanders, their links and characteristics, and the marker
   * that says the count tables are current.
   */
  async clear(manager: EntityManager): Promise<void> {
    await manager.getRepository(MeanderCharacteristic).deleteAll();
    await manager.query(`DELETE FROM ${this.linkTable()}`);
    for (const entity of [Meander, AggregateMarker]) {
      await manager.getRepository(entity).deleteAll();
    }
  }

  /** Drops the number values nothing links to. */
  async dropUnusedValues(manager: EntityManager): Promise<void> {
    await manager.query(
      `DELETE FROM ${this.table(Attribute, manager)} AS attribute
       WHERE attribute.value IS NOT NULL AND NOT EXISTS (
         SELECT 1 FROM ${this.linkTable()} AS link
         WHERE link.attribute_id = attribute.id
       )`,
    );
  }

  /** Writes a batch's meanders, then links each to its attributes. */
  async insert(
    manager: EntityManager,
    records: readonly LinkedRecord[],
  ): Promise<void> {
    const ids = await this.insertMeanders(manager, records);
    await this.insertLinks(
      manager,
      records.map(({ attributeIds, meander }) => ({
        attributeIds,
        meanderId: String(ids.get(meander.code)),
      })),
    );
  }

  /** Replaces one meander's links. */
  async relink(manager: EntityManager, links: MeanderLinks): Promise<void> {
    await manager.query(
      `DELETE FROM ${this.linkTable()} WHERE meander_id = $1`,
      [links.meanderId],
    );
    await this.insertLinks(manager, [links]);
  }

  /** Reclaims the replaced rows and refreshes statistics, after the commit. */
  async vacuum(): Promise<void> {
    const { metadata } =
      this.meanderRepository.manager.getRepository(AttributeExpression);
    const tables = [
      this.table(Meander),
      this.linkTable(),
      this.table(Attribute),
      this.table(AttributeExpression),
      metadata.closureJunctionTable.tablePath,
      this.table(MeanderCharacteristic),
      this.table(AggregateMarker),
    ];

    await this.meanderRepository.query(`VACUUM (ANALYZE) ${tables.join(", ")}`);
  }
}
