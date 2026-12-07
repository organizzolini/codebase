import type { MigrationInterface, QueryRunner } from "typeorm";

/** Fails the migration, naming the index, table, columns and group count, when rows would violate a unique index built with NULLs equal (which `GROUP BY` also does). */
function duplicateCheck(
  table: string,
  index: string,
  columns: readonly string[],
): string {
  const list = columns.map((column) => `"${column}"`).join(", ");
  return `DO $$ DECLARE offending integer; BEGIN SELECT count(*) INTO offending FROM (SELECT 1 FROM "${table}" GROUP BY ${list} HAVING count(*) > 1) AS duplicates; IF offending > 0 THEN RAISE EXCEPTION 'Cannot create unique index ${index} on ${table} (${columns.join(", ")}): % groups of rows share a key (NULLs count as equal). Remove or merge the duplicates, then run the migration again.', offending; END IF; END $$`;
}

/**
 * Names each natural key `<table>_natural_key`, so a merge finds it: renames the unique constraints and indexes of authors, texts, words, lexemes, word forms and word lexemes, and adds one over the id of translations and forms, which no column set can key (see their entities). The lines, tokens, pronunciations and principal parts keys run over a nullable relation, so their indexes are created `NULLS NOT DISTINCT` by SQL, which TypeORM cannot declare: two NULLs match. No data changes: each new unique index is preceded by a check that fails, naming the duplicates, instead of deleting any. Lines and tokens build the new index before dropping the old, so reads are never blocked. Reversing rebuilds the pronunciations constraint from a unique index, which squawk accepts.
 */
export class Migration1796500000000 implements MigrationInterface {
  name = "Migration1796500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "authors" RENAME CONSTRAINT "UQ_f068a15d416578e89d41189ca25" TO "authors_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "texts" RENAME CONSTRAINT "UQ_1e4747c023445108890a5cadaeb" TO "texts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "words" RENAME CONSTRAINT "UQ_e02087015bb44b8ee83a801ca45" TO "words_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexemes" RENAME CONSTRAINT "UQ_7e69b70876dfb25936d3eb7f0fa" TO "lexemes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_a3450e22c3c4ab78e8f3f817c8" RENAME TO "word_forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_3bfcf800c79bf43fa516db099d" RENAME TO "word_lexemes_natural_key"`,
    );
    await queryRunner.query(
      duplicateCheck("lines", "lines_natural_key", ["text_id", "index"]),
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "lines_natural_key" ON "lines"  ("text_id", "index") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(`DROP INDEX "IDX_b2c6fef6d09c7cd7b3c92a5664"`);
    await queryRunner.query(
      duplicateCheck("tokens", "tokens_natural_key", ["line_id", "index"]),
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tokens_natural_key" ON "tokens"  ("line_id", "index") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(`DROP INDEX "IDX_3e996c69e86e8b258ca8703166"`);
    await queryRunner.query(
      duplicateCheck("pronunciations", "pronunciations_natural_key", [
        "lexeme_id",
        "variant",
      ]),
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "pronunciations_natural_key" ON "pronunciations"  ("lexeme_id", "variant") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `ALTER TABLE "pronunciations" DROP CONSTRAINT "UQ_a90eaf47f480c0d14365fdd34b1"`,
    );
    await queryRunner.query(
      duplicateCheck("principal_parts", "principal_parts_natural_key", [
        "lexeme_id",
        "name",
      ]),
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "principal_parts_natural_key" ON "principal_parts"  ("lexeme_id", "name") NULLS NOT DISTINCT`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "translations_natural_key" ON "translations"  ("id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "forms_natural_key" ON "forms"  ("id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP INDEX "forms_natural_key"`);
    await queryRunner.query(`DROP INDEX "translations_natural_key"`);
    await queryRunner.query(`DROP INDEX "principal_parts_natural_key"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "pronunciations_rebuilt" ON "pronunciations"  ("lexeme_id", "variant")`,
    );
    await queryRunner.query(`DROP INDEX "pronunciations_natural_key"`);
    await queryRunner.query(
      `ALTER TABLE "pronunciations" ADD CONSTRAINT "UQ_a90eaf47f480c0d14365fdd34b1" UNIQUE USING INDEX "pronunciations_rebuilt"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_3e996c69e86e8b258ca8703166" ON "tokens"  ("line_id", "index") `,
    );
    await queryRunner.query(`DROP INDEX "tokens_natural_key"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_b2c6fef6d09c7cd7b3c92a5664" ON "lines"  ("text_id", "index") `,
    );
    await queryRunner.query(`DROP INDEX "lines_natural_key"`);
    await queryRunner.query(
      `ALTER INDEX "word_lexemes_natural_key" RENAME TO "IDX_3bfcf800c79bf43fa516db099d"`,
    );
    await queryRunner.query(
      `ALTER INDEX "word_forms_natural_key" RENAME TO "IDX_a3450e22c3c4ab78e8f3f817c8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexemes" RENAME CONSTRAINT "lexemes_natural_key" TO "UQ_7e69b70876dfb25936d3eb7f0fa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "words" RENAME CONSTRAINT "words_natural_key" TO "UQ_e02087015bb44b8ee83a801ca45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "texts" RENAME CONSTRAINT "texts_natural_key" TO "UQ_1e4747c023445108890a5cadaeb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "authors" RENAME CONSTRAINT "authors_natural_key" TO "UQ_f068a15d416578e89d41189ca25"`,
    );
  }
}
