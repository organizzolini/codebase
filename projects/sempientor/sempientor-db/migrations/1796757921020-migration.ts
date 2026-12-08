import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the surveys, their candidates and parts, and the occupancies linking attested words. */
export class Migration1796757921020 implements MigrationInterface {
  name = "Migration1796757921020";

  /** Drops the foreign keys, indexes, tables and enum in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "occupancies" DROP CONSTRAINT "FK_d978f9391197cfc3033d7a6b0cd"; ALTER TABLE "occupancies" DROP CONSTRAINT "FK_d756dd69abd2b251cb78fd89f60"; ALTER TABLE "candidate_parts" DROP CONSTRAINT "FK_a4a2188af96383a92b5ffb28ec7"; ALTER TABLE "candidate_parts" DROP CONSTRAINT "FK_5e16a346b798e6cfae44023407f"; ALTER TABLE "candidate_parts" DROP CONSTRAINT "FK_43a372d8c834ef5d05fd350a118"; ALTER TABLE "candidates" DROP CONSTRAINT "FK_14f8c798fa2f7df948845adb6c9"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "occupancies" IS NULL; DROP INDEX "sempientor"."occupancies_word_id"; DROP TABLE "occupancies"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "candidate_parts" IS NULL; DROP INDEX "sempientor"."candidate_parts_sense_id"; DROP INDEX "sempientor"."candidate_parts_morpheme_id"; DROP TABLE "candidate_parts"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "candidates" IS NULL; DROP TABLE "candidates"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "surveys" IS NULL; DROP TABLE "surveys"`,
    );
    await queryRunner.query(`DROP TYPE "sempientor"."survey_kind"`);
  }

  /** Creates the kind enum, four tables, their indexes and foreign keys. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."survey_kind" AS ENUM('morphological')`,
    );
    await queryRunner.query(
      `CREATE TABLE "surveys" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "kind" "sempientor"."survey_kind" NOT NULL, "parameters" jsonb NOT NULL, CONSTRAINT "surveys_kind_parameters" UNIQUE ("kind", "parameters"), CONSTRAINT "PK_1b5e3d4aaeb2321ffa98498c971" PRIMARY KEY ("id")); COMMENT ON COLUMN "surveys"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "surveys"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "surveys"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "surveys"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "surveys"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "surveys"."kind" IS 'The kind of gap the survey looks for'; COMMENT ON COLUMN "surveys"."parameters" IS 'The parameters the survey ran under'; COMMENT ON TABLE "surveys" IS 'One survey of a kind, with the parameters it ran under'`,
    );
    await queryRunner.query(
      `CREATE TABLE "candidates" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "form" text NOT NULL, "survey_id" uuid NOT NULL, CONSTRAINT "candidates_survey_form" UNIQUE ("survey_id", "form"), CONSTRAINT "PK_140681296bf033ab1eb95288abb" PRIMARY KEY ("id")); COMMENT ON COLUMN "candidates"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "candidates"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "candidates"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "candidates"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "candidates"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "candidates"."form" IS 'The generated spelling of the candidate'; COMMENT ON COLUMN "candidates"."survey_id" IS 'The survey that generated the candidate'; COMMENT ON TABLE "candidates" IS 'One form a survey generated, kept whether or not a word occupies it'`,
    );
    await queryRunner.query(
      `CREATE TABLE "candidate_parts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "candidate_id" uuid NOT NULL, "morpheme_id" uuid NOT NULL, "position" smallint NOT NULL, "sense_id" uuid, CONSTRAINT "candidate_parts_candidate_position" UNIQUE ("candidate_id", "position"), CONSTRAINT "PK_771091e83e9be4338fd44f5d659" PRIMARY KEY ("id")); COMMENT ON COLUMN "candidate_parts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "candidate_parts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "candidate_parts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "candidate_parts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "candidate_parts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "candidate_parts"."candidate_id" IS 'The candidate this morpheme composes'; COMMENT ON COLUMN "candidate_parts"."morpheme_id" IS 'The morpheme occupying this place'; COMMENT ON COLUMN "candidate_parts"."position" IS 'Zero-based place of the morpheme in word order'; COMMENT ON COLUMN "candidate_parts"."sense_id" IS 'The morpheme sense applied, null for a root or a deleted sense'; CREATE INDEX "candidate_parts_morpheme_id" ON "candidate_parts"  ("morpheme_id") ; CREATE INDEX "candidate_parts_sense_id" ON "candidate_parts"  ("sense_id") ; COMMENT ON TABLE "candidate_parts" IS 'One morpheme of a candidate and the sense applied, in word order'`,
    );
    await queryRunner.query(
      `CREATE TABLE "occupancies" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "candidate_id" uuid NOT NULL, "word_id" uuid NOT NULL, CONSTRAINT "occupancies_candidate_word" UNIQUE ("candidate_id", "word_id"), CONSTRAINT "PK_0fe5d113cbd6e522b3c4e1a3b86" PRIMARY KEY ("id")); COMMENT ON COLUMN "occupancies"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "occupancies"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "occupancies"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "occupancies"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "occupancies"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "occupancies"."candidate_id" IS 'The candidate the word occupies'; COMMENT ON COLUMN "occupancies"."word_id" IS 'The attested word occupying the candidate'; CREATE INDEX "occupancies_word_id" ON "occupancies"  ("word_id") ; COMMENT ON TABLE "occupancies" IS 'An attested word occupying a candidate''s form'`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" ADD CONSTRAINT "FK_14f8c798fa2f7df948845adb6c9" FOREIGN KEY ("survey_id") REFERENCES "surveys"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "candidate_parts" ADD CONSTRAINT "FK_43a372d8c834ef5d05fd350a118" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "candidate_parts" ADD CONSTRAINT "FK_5e16a346b798e6cfae44023407f" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION; ALTER TABLE "candidate_parts" ADD CONSTRAINT "FK_a4a2188af96383a92b5ffb28ec7" FOREIGN KEY ("sense_id") REFERENCES "morpheme_senses"("id") ON DELETE SET NULL ON UPDATE NO ACTION; ALTER TABLE "occupancies" ADD CONSTRAINT "FK_d756dd69abd2b251cb78fd89f60" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "occupancies" ADD CONSTRAINT "FK_d978f9391197cfc3033d7a6b0cd" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
