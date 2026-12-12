import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the semantic cells table, linked to the candidate each stands for. */
export class Migration1796922048559 implements MigrationInterface {
  name = "Migration1796922048559";

  /** Drops the semantic cells table with its link. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "semantic_cells" DROP CONSTRAINT "FK_f3cfd55e547421e58e73ff87304"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "semantic_cells" IS NULL`);
    await queryRunner.query(`DROP TABLE "semantic_cells"`);
  }

  /** Creates the semantic cells table, then its link to candidates. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "semantic_cells" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "candidate_id" uuid NOT NULL, "cell" jsonb NOT NULL, "occupied_neighbors" smallint NOT NULL, "rank" smallint NOT NULL, CONSTRAINT "semantic_cells_candidate" UNIQUE ("candidate_id"), CONSTRAINT "PK_9ec62fd061ba384a44cb44bf720" PRIMARY KEY ("id")); COMMENT ON COLUMN "semantic_cells"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "semantic_cells"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "semantic_cells"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "semantic_cells"."candidate_id" IS 'The candidate that stands for the cell'; COMMENT ON COLUMN "semantic_cells"."cell" IS 'The cell''s bounds on each axis, its nearest senses and its grid'; COMMENT ON COLUMN "semantic_cells"."occupied_neighbors" IS 'How many cells next to this one a sense occupies'; COMMENT ON COLUMN "semantic_cells"."rank" IS 'One-based place of the cell when it was recorded; a later run can tie'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "semantic_cells" IS 'The empty cell of a reduced semantic space a candidate stands for'`,
    );
    await queryRunner.query(
      `ALTER TABLE "semantic_cells" ADD CONSTRAINT "FK_f3cfd55e547421e58e73ff87304" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
