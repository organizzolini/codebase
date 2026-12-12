import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates and drops the ingestion checkpoints a lexicon stream resumes from. */
export class Migration1796683893976 implements MigrationInterface {
  name = "Migration1796683893976";

  /** Drops the checkpoints table. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`COMMENT ON TABLE "ingestion_checkpoints" IS NULL`);
    await queryRunner.query(`DROP TABLE "ingestion_checkpoints"`);
  }

  /** Creates the checkpoints table, its keys and comments. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "ingestion_checkpoints" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "committed_lines" bigint NOT NULL DEFAULT '0', "source" text NOT NULL, CONSTRAINT "ingestion_checkpoints_source" UNIQUE ("source"), CONSTRAINT "PK_f1015befbf39c6bc32936e62c6d" PRIMARY KEY ("id")); COMMENT ON COLUMN "ingestion_checkpoints"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "ingestion_checkpoints"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "ingestion_checkpoints"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "ingestion_checkpoints"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "ingestion_checkpoints"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "ingestion_checkpoints"."committed_lines" IS 'How many lines of the stream the committed batches covered'; COMMENT ON COLUMN "ingestion_checkpoints"."source" IS 'The identity of the lexicon stream the checkpoint belongs to'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "ingestion_checkpoints" IS 'How many lines of one lexicon stream the committed batches covered'`,
    );
  }
}
