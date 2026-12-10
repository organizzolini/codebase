import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the review decisions table, linked to the candidate each decides. */
export class Migration1796906586454 implements MigrationInterface {
  name = "Migration1796906586454";

  /** Drops the review decisions table with its link, then the decision type. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "review_decisions" DROP CONSTRAINT "FK_791c94a07f7ea8788e1aaa2bfd2"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "review_decisions" IS NULL`);
    await queryRunner.query(`DROP TABLE "review_decisions"`);
    await queryRunner.query(`DROP TYPE "sempientor"."review_decision"`);
  }

  /** Creates the decision type, then the table, then its link to candidates. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."review_decision" AS ENUM('approved', 'rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "review_decisions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "candidate_id" uuid NOT NULL, "decision" "sempientor"."review_decision" NOT NULL, "definition" text, CONSTRAINT "review_decisions_candidate" UNIQUE ("candidate_id"), CONSTRAINT "review_decisions_definition_not_blank" CHECK ("definition" IS NULL OR "definition" ~ '[^[:space:]]'), CONSTRAINT "PK_1fb0883c5b1ef83c015f2ab3b24" PRIMARY KEY ("id")); COMMENT ON COLUMN "review_decisions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "review_decisions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "review_decisions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "review_decisions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "review_decisions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "review_decisions"."candidate_id" IS 'The candidate that was decided'; COMMENT ON COLUMN "review_decisions"."decision" IS 'Whether the person approved or rejected the candidate'; COMMENT ON COLUMN "review_decisions"."definition" IS 'The definition the person wrote, null if none or rejected'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "review_decisions" IS 'A person''s decision about a candidate, beside the machine verdicts'`,
    );
    await queryRunner.query(
      `ALTER TABLE "review_decisions" ADD CONSTRAINT "FK_791c94a07f7ea8788e1aaa2bfd2" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }
}
