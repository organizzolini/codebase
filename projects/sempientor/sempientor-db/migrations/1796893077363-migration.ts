import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the corpus frequencies table, the attestation source and the pending index. */
export class Migration1796893077363 implements MigrationInterface {
  name = "Migration1796893077363";

  /** Drops the candidate column, the enum and the corpus table in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "candidates"."attestation_source" IS 'Where attestation found the form used, null unless it failed'`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."candidates_survey_attestation_pending"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" DROP COLUMN "attestation_source"`,
    );
    await queryRunner.query(`DROP TYPE "sempientor"."attestation_source"`);
    await queryRunner.query(`COMMENT ON TABLE "corpus_frequencies" IS NULL`);
    await queryRunner.query(`DROP TABLE "corpus_frequencies"`);
  }

  /** Creates the corpus table, the source enum and the candidate column. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "corpus_frequencies" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "language" text NOT NULL DEFAULT 'en', "occurrences" bigint NOT NULL, "word" text NOT NULL, CONSTRAINT "corpus_frequencies_language_word" UNIQUE ("language", "word"), CONSTRAINT "PK_dfb92ba5faff653a966b2a9bf3c" PRIMARY KEY ("id")); COMMENT ON COLUMN "corpus_frequencies"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "corpus_frequencies"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "corpus_frequencies"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "corpus_frequencies"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "corpus_frequencies"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "corpus_frequencies"."language" IS 'The language code of the corpus, such as en'; COMMENT ON COLUMN "corpus_frequencies"."occurrences" IS 'How many times the corpus counts the word'; COMMENT ON COLUMN "corpus_frequencies"."word" IS 'The word as the corpus spells it'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "corpus_frequencies" IS 'One word of a frequency corpus with its occurrence count'`,
    );
    await queryRunner.query(
      `CREATE TYPE "sempientor"."attestation_source" AS ENUM('both', 'corpus', 'lexicon')`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" ADD "attestation_source" "sempientor"."attestation_source"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "candidates"."attestation_source" IS 'Where attestation found the form used, null unless it failed'`,
    );
    await queryRunner.query(
      `CREATE INDEX "candidates_survey_attestation_pending" ON "candidates" ("survey_id", "id") WHERE "attestation_verdict" IS NULL`,
    );
  }
}
