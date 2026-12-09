import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the model verdicts table, its assay enum, its index and its foreign key. */
export class Migration1796846830377 implements MigrationInterface {
  name = "Migration1796846830377";

  /** Drops the foreign key, the index, the table and the enum in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "model_verdicts" DROP CONSTRAINT "FK_d42f91be982f6d103bf685d79e1"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "model_verdicts" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "sempientor"."model_verdicts_assay_model"`,
    );
    await queryRunner.query(`DROP TABLE "model_verdicts"`);
    await queryRunner.query(`DROP TYPE "sempientor"."model_assay"`);
  }

  /** Creates the enum, the table with its natural key, the index and the foreign key. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."model_assay" AS ENUM('meaning')`,
    );
    await queryRunner.query(
      `CREATE TABLE "model_verdicts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "assay" "sempientor"."model_assay" NOT NULL, "candidate_id" uuid NOT NULL, "input_hash" text NOT NULL, "model" text NOT NULL, "model_version" text NOT NULL, "verdict" "sempientor"."assay_verdict" NOT NULL, CONSTRAINT "model_verdicts_judgment" UNIQUE ("candidate_id", "assay", "model", "model_version", "input_hash"), CONSTRAINT "PK_cf3241be25aeb98bbfc11eb6171" PRIMARY KEY ("id")); COMMENT ON COLUMN "model_verdicts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "model_verdicts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "model_verdicts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "model_verdicts"."assay" IS 'The probabilistic assay the model judged'; COMMENT ON COLUMN "model_verdicts"."candidate_id" IS 'The candidate the model judged'; COMMENT ON COLUMN "model_verdicts"."input_hash" IS 'SHA-256 of the input the model was given'; COMMENT ON COLUMN "model_verdicts"."model" IS 'The name of the model that gave the verdict'; COMMENT ON COLUMN "model_verdicts"."model_version" IS 'The version of the model that gave the verdict'; COMMENT ON COLUMN "model_verdicts"."verdict" IS 'The model''s finding, failed if it blocks the candidate'`,
    );
    await queryRunner.query(
      `CREATE INDEX "model_verdicts_assay_model" ON "model_verdicts"  ("assay", "model", "model_version") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "model_verdicts" IS 'One model''s verdict on a candidate for a probabilistic assay'`,
    );
    await queryRunner.query(
      `ALTER TABLE "model_verdicts" ADD CONSTRAINT "FK_d42f91be982f6d103bf685d79e1" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
