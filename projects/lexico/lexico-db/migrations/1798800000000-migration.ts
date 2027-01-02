import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Makes every natural key a unique constraint, adding one to inflections: each
 * takes over its index as it stands, so only the inflections index is built.
 * Fails, deleting nothing, if two inflections have no lexeme. Reversing rebuilds
 * every index.
 */
export class Migration1798800000000 implements MigrationInterface {
  name = "Migration1798800000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "inflections_natural_key" ON "lexico"."inflections" ("lexeme_id") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."inflections" ADD CONSTRAINT "inflections_natural_key" UNIQUE USING INDEX "inflections_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."lines" ADD CONSTRAINT "lines_natural_key" UNIQUE USING INDEX "lines_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."tokens" ADD CONSTRAINT "tokens_natural_key" UNIQUE USING INDEX "tokens_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."pronunciations"
        ADD CONSTRAINT "pronunciations_natural_key" UNIQUE USING INDEX "pronunciations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."principal_parts"
        ADD CONSTRAINT "principal_parts_natural_key" UNIQUE USING INDEX "principal_parts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."translations" ADD CONSTRAINT "translations_natural_key" UNIQUE USING INDEX "translations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."word_forms" ADD CONSTRAINT "word_forms_natural_key" UNIQUE USING INDEX "word_forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."word_lexemes" ADD CONSTRAINT "word_lexemes_natural_key" UNIQUE USING INDEX "word_lexemes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."forms" ADD CONSTRAINT "forms_natural_key" UNIQUE USING INDEX "forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."inflections" DROP CONSTRAINT "REL_ebe1d473505c1ffc72c57d5773"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "forms_rebuilt" ON "lexico"."forms" ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."forms" DROP CONSTRAINT "forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."forms_rebuilt" RENAME TO "forms_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "word_lexemes_rebuilt" ON "lexico"."word_lexemes" ("word_id", "lexeme_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."word_lexemes" DROP CONSTRAINT "word_lexemes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."word_lexemes_rebuilt" RENAME TO "word_lexemes_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "word_forms_rebuilt" ON "lexico"."word_forms" ("word_id", "form_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."word_forms" DROP CONSTRAINT "word_forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."word_forms_rebuilt" RENAME TO "word_forms_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "translations_rebuilt" ON "lexico"."translations" ("lexeme_id", "data") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."translations" DROP CONSTRAINT "translations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."translations_rebuilt" RENAME TO "translations_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "principal_parts_rebuilt" ON "lexico"."principal_parts" ("lexeme_id", "name") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."principal_parts" DROP CONSTRAINT "principal_parts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."principal_parts_rebuilt" RENAME TO "principal_parts_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "pronunciations_rebuilt" ON "lexico"."pronunciations" ("lexeme_id", "variant") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."pronunciations" DROP CONSTRAINT "pronunciations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."pronunciations_rebuilt" RENAME TO "pronunciations_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tokens_rebuilt" ON "lexico"."tokens" ("line_id", "index") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."tokens" DROP CONSTRAINT "tokens_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."tokens_rebuilt" RENAME TO "tokens_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "lines_rebuilt" ON "lexico"."lines" ("text_id", "index") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."lines" DROP CONSTRAINT "lines_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "lexico"."lines_rebuilt" RENAME TO "lines_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "inflections_rebuilt" ON "lexico"."inflections" ("lexeme_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."inflections" ADD CONSTRAINT "REL_ebe1d473505c1ffc72c57d5773" UNIQUE USING INDEX "inflections_rebuilt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexico"."inflections" DROP CONSTRAINT "inflections_natural_key"`,
    );
  }
}
