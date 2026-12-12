import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Keys translations on (lexeme, text) so a merge matches them by content. Unlike every other natural-key migration, it DELETES rows: it keeps the oldest translation (lowest created_at, then id) of each lexeme and text and removes the repeats. Nothing references translations, so no foreign key needs to change. The new index is built before the old id index is dropped. Reversing cannot restore deleted rows; it only puts the id index back.
 */
export class Migration1796600000000 implements MigrationInterface {
  name = "Migration1796600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DELETE FROM "translations" WHERE "id" IN (SELECT "id" FROM (SELECT "id", row_number() OVER (PARTITION BY "lexeme_id", "data" ORDER BY "created_at", "id") AS "position" FROM "translations") AS "ranked" WHERE "position" > 1)`,
    );
    await queryRunner.query(
      `ALTER INDEX "translations_natural_key" RENAME TO "translations_id_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "translations_natural_key" ON "translations"  ("lexeme_id", "data") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(`DROP INDEX "translations_id_key"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "translations_id_key" ON "translations"  ("id")`,
    );
    await queryRunner.query(`DROP INDEX "translations_natural_key"`);
    await queryRunner.query(
      `ALTER INDEX "translations_id_key" RENAME TO "translations_natural_key"`,
    );
  }
}
