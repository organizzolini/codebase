import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the phonotactic segment and biphone tables and the syllable slot type. */
export class Migration1796899302426 implements MigrationInterface {
  name = "Migration1796899302426";

  /** Drops the two tables, then the slot type. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`COMMENT ON TABLE "phonotactic_biphones" IS NULL`);
    await queryRunner.query(`DROP TABLE "phonotactic_biphones"`);
    await queryRunner.query(`COMMENT ON TABLE "phonotactic_segments" IS NULL`);
    await queryRunner.query(`DROP TABLE "phonotactic_segments"`);
    await queryRunner.query(`DROP TYPE "sempientor"."syllable_slot"`);
  }

  /** Creates the slot type, then the two statistics tables. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."syllable_slot" AS ENUM('coda', 'nucleus', 'onset')`,
    );
    await queryRunner.query(
      `CREATE TABLE "phonotactic_segments" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "occurrences" bigint NOT NULL, "probability" double precision NOT NULL, "segment" text NOT NULL, "slot" "sempientor"."syllable_slot" NOT NULL, "slot_index" smallint NOT NULL, CONSTRAINT "phonotactic_segments_slot_index_segment" UNIQUE ("slot", "slot_index", "segment"), CONSTRAINT "PK_6a0c9f021d310b7b15d88cc7d75" PRIMARY KEY ("id")); COMMENT ON COLUMN "phonotactic_segments"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "phonotactic_segments"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "phonotactic_segments"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "phonotactic_segments"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "phonotactic_segments"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "phonotactic_segments"."occurrences" IS 'How many word transcriptions put the segment at the position'; COMMENT ON COLUMN "phonotactic_segments"."probability" IS 'The share of the position''s occurrences it accounts for'; COMMENT ON COLUMN "phonotactic_segments"."segment" IS 'The phoneme as the IPA transcription writes it'; COMMENT ON COLUMN "phonotactic_segments"."slot" IS 'The part of the syllable the position is in'; COMMENT ON COLUMN "phonotactic_segments"."slot_index" IS 'The position counted from the slot''s start, from zero'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "phonotactic_segments" IS 'One segment at one syllable position with its learned probability'`,
    );
    await queryRunner.query(
      `CREATE TABLE "phonotactic_biphones" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "following" text NOT NULL, "occurrences" bigint NOT NULL, "preceding" text NOT NULL, "probability" double precision NOT NULL, CONSTRAINT "phonotactic_biphones_preceding_following" UNIQUE ("preceding", "following"), CONSTRAINT "PK_9a04ef7174fbc8f77e28a4f071d" PRIMARY KEY ("id")); COMMENT ON COLUMN "phonotactic_biphones"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "phonotactic_biphones"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "phonotactic_biphones"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "phonotactic_biphones"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "phonotactic_biphones"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "phonotactic_biphones"."following" IS 'The segment that comes second, or the end marker'; COMMENT ON COLUMN "phonotactic_biphones"."occurrences" IS 'How many word transcriptions pair the two segments'; COMMENT ON COLUMN "phonotactic_biphones"."preceding" IS 'The segment that comes first, or the start marker'; COMMENT ON COLUMN "phonotactic_biphones"."probability" IS 'The share of the preceding segment''s pairs it accounts for'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "phonotactic_biphones" IS 'One adjacent segment pair in a syllable with its learned probability'`,
    );
  }
}
