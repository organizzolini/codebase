import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds each lexeme's first letter, generated from its lemma, and its frequency in the library, filled in from the rows present. Reversing drops both columns.
 */
export class Migration1796700000000 implements MigrationInterface {
  name = "Migration1796700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "lexemes" ADD "first_letter" text GENERATED ALWAYS AS (substring(translate(lower(pg_catalog.normalize(lemma, 'NFD')), 'æœ', 'ao') from '[a-z]')) VIRTUAL`,
    );
    await queryRunner.query(
      `INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (current_database(), current_schema(), 'lexemes', 'GENERATED_COLUMN', 'first_letter', 'substring(translate(lower(pg_catalog.normalize(lemma, ''NFD'')), ''æœ'', ''ao'') from ''[a-z]'')')`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "lexemes"."first_letter" IS 'First letter of the lemma, without macrons or case'`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexemes" ADD "frequency" bigint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "lexemes"."frequency" IS 'Number of library tokens linked to the lemma''s words'`,
    );
    await queryRunner.query(
      `UPDATE "lexemes" AS lexeme SET "frequency" = counted.frequency FROM (SELECT link.lexeme_id, sum(spellings.occurrences) AS frequency FROM (SELECT token.word_id, count(*) AS occurrences FROM "tokens" AS token LEFT JOIN "texts" AS source_text ON token.text_id = source_text.id WHERE token.deleted_at IS NULL AND source_text.deleted_at IS NULL GROUP BY token.word_id) AS spellings INNER JOIN "words" AS word ON spellings.word_id = word.id AND word.deleted_at IS NULL INNER JOIN "word_lexemes" AS link ON word.id = link.word_id AND link.deleted_at IS NULL GROUP BY link.lexeme_id) AS counted WHERE counted.lexeme_id = lexeme.id`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER TABLE "lexemes" DROP COLUMN "frequency"`);
    await queryRunner.query(
      `DELETE FROM "typeorm_metadata" WHERE "type" = 'GENERATED_COLUMN' AND "name" = 'first_letter' AND "schema" = current_schema() AND "table" = 'lexemes'`,
    );
    await queryRunner.query(`ALTER TABLE "lexemes" DROP COLUMN "first_letter"`);
  }
}
