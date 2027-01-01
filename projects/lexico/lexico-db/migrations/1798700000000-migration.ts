import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Drops the indexes of authors and texts that no query reads since the library reads its copies.
 */
export class Migration1798700000000 implements MigrationInterface {
  name = "Migration1798700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_material_trigram_index"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_inscription_type_trigram_index"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_find_spot_trigram_index"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_province_trigram_index"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_editors_trigram_index"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."texts_edition_trigram_index"`,
    );
    await queryRunner.query(`DROP INDEX "lexico"."texts_title_trigram_index"`);
    await queryRunner.query(
      `DROP INDEX "lexico"."authors_full_name_trigram_index"`,
    );
    await queryRunner.query(`DROP INDEX "lexico"."authors_name_trigram_index"`);
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_4988c2efe1fb00bbb29bf6f8e7"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_2a0c27529d76d715b395786a7a"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_e7b3b7c7b6ff09bb28cb7df2a1"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_9039f9c2ff6a85fd10615a152e"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_f0631396c58b440823c119cb98"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_c9e6b3e10ab5b5ffedb7c9952d"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_9f0177268a4ea307a6c10b49e7"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_1d44ec83bfa5295cf65e838ed4"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_fa96ab69770596a5b785418114"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_b113252bc909a617be507428f4"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_6c64b3df09e6774438aeca7e0b"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_0c3216bb9e5fc49eeac82eadba"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_9c72846ba6465ecf5c64889b7d"`,
    );
    await queryRunner.query(
      `DROP INDEX "lexico"."IDX_c9bb82bf46817f61196947a664"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE INDEX "IDX_c9bb82bf46817f61196947a664" ON "lexico"."authors" ("era")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9c72846ba6465ecf5c64889b7d" ON "lexico"."authors" ("start_year")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0c3216bb9e5fc49eeac82eadba" ON "lexico"."authors" ("end_year")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6c64b3df09e6774438aeca7e0b" ON "lexico"."authors" ("name")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b113252bc909a617be507428f4" ON "lexico"."texts" ("collection")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_fa96ab69770596a5b785418114" ON "lexico"."texts" ("end_year")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1d44ec83bfa5295cf65e838ed4" ON "lexico"."texts" ("inscription_type")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9f0177268a4ea307a6c10b49e7" ON "lexico"."texts" ("line_count")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c9e6b3e10ab5b5ffedb7c9952d" ON "lexico"."texts" ("material")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f0631396c58b440823c119cb98" ON "lexico"."texts" ("print_year")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9039f9c2ff6a85fd10615a152e" ON "lexico"."texts" ("province")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e7b3b7c7b6ff09bb28cb7df2a1" ON "lexico"."texts" ("recognised_word_count")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2a0c27529d76d715b395786a7a" ON "lexico"."texts" ("start_year")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4988c2efe1fb00bbb29bf6f8e7" ON "lexico"."texts" ("word_count")`,
    );
    await queryRunner.query(
      `CREATE INDEX "authors_name_trigram_index" ON "lexico"."authors" USING gin (LOWER("name") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "authors_full_name_trigram_index" ON "lexico"."authors" USING gin (LOWER("full_name") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_title_trigram_index" ON "lexico"."texts" USING gin (LOWER("title") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_edition_trigram_index" ON "lexico"."texts" USING gin (LOWER("edition") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_editors_trigram_index" ON "lexico"."texts" USING gin (LOWER("editors") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_province_trigram_index" ON "lexico"."texts" USING gin (LOWER("province") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_find_spot_trigram_index" ON "lexico"."texts" USING gin (LOWER("find_spot") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_inscription_type_trigram_index" ON "lexico"."texts" USING gin (LOWER("inscription_type") gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX "texts_material_trigram_index" ON "lexico"."texts" USING gin (LOWER("material") gin_trgm_ops)`,
    );
  }
}
