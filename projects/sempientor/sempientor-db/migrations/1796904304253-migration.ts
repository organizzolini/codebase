import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the coinages table, linked to the candidate each came from. */
export class Migration1796904304253 implements MigrationInterface {
  name = "Migration1796904304253";

  /** Drops the coinages table with its link to candidates. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "coinages" DROP CONSTRAINT "FK_44e8f3e1024160792fe327c5d3f"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "coinages" IS NULL`);
    await queryRunner.query(`DROP TABLE "coinages"`);
  }

  /** Creates the table, then its link to candidates. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "coinages" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "candidate_id" uuid NOT NULL, "definition" text NOT NULL, CONSTRAINT "coinages_candidate" UNIQUE ("candidate_id"), CONSTRAINT "coinages_definition_not_blank" CHECK ("definition" ~ '[^[:space:]]'), CONSTRAINT "PK_2798ef68334c9408f494e7a4efe" PRIMARY KEY ("id")); COMMENT ON COLUMN "coinages"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "coinages"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "coinages"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "coinages"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "coinages"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "coinages"."candidate_id" IS 'The candidate that was approved'; COMMENT ON COLUMN "coinages"."definition" IS 'The written definition of the coinage'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "coinages" IS 'An approved candidate with its written definition'`,
    );
    await queryRunner.query(
      `ALTER TABLE "coinages" ADD CONSTRAINT "FK_44e8f3e1024160792fe327c5d3f" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }
}
