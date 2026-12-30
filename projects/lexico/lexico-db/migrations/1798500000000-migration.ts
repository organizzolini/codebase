/* cspell:words ltrim */

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Stores each lemma's alphabetical key, copied for lists to sort by, and indexes the translations as searches compare them.
 */
export class Migration1798500000000 implements MigrationInterface {
  name = "Migration1798500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "lexemes" ADD "alphabetical" text GENERATED ALWAYS AS (ltrim(replace(replace(translate(lower(lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-')) VIRTUAL`,
    );
    await queryRunner.query(
      `INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (current_database(), current_schema(), 'lexemes', 'GENERATED_COLUMN', 'alphabetical', 'ltrim(replace(replace(translate(lower(lemma), ''āēīōūȳăĕĭŏŭäëïöüÿ'', ''aeiouyaeiouaeiouy''),' || ' ''æ'', ''ae''), ''œ'', ''oe''), ''-'')')`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "lexemes"."alphabetical" IS 'Lemma as lists sort it: lower case, without macrons or a leading hyphen'`,
    );
    await queryRunner.query(
      `ALTER TABLE lexico_analytical.lexemes ADD COLUMN alphabetical text`,
    );
    // The next ingest, within a minute, fills the copy's column.
    await queryRunner.query(
      `INSERT INTO lexico_analytical.ingest_changes DEFAULT VALUES`,
    );
    await queryRunner.query(
      `CREATE INDEX "translations_data_trigram_index" ON "translations" USING gin ((regexp_replace(pg_catalog.normalize(lower("data"), 'NFD'), '[̀-ͯ]', '', 'g')) gin_trgm_ops)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP INDEX "translations_data_trigram_index"`);
    await queryRunner.query(
      `ALTER TABLE lexico_analytical.lexemes DROP COLUMN alphabetical`,
    );
    await queryRunner.query(
      `DELETE FROM "typeorm_metadata" WHERE "type" = 'GENERATED_COLUMN' AND "name" = 'alphabetical' AND "schema" = current_schema() AND "table" = 'lexemes'`,
    );
    await queryRunner.query(`ALTER TABLE "lexemes" DROP COLUMN "alphabetical"`);
  }
}
