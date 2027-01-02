import type { MigrationInterface, QueryRunner } from "typeorm";

/** Gives each semantic gap its cell's label as a column, filled for existing rows, and keys the table on it in place of the survey index. Two rows of one label in a survey fail it. */
export class Migration1798860879807 implements MigrationInterface {
  name = "Migration1798860879807";

  /** Restores the survey index and drops the column, which takes the natural key with it. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE INDEX "semantic_gaps_survey_id" ON "semantic_gaps" ("survey_id")`,
    );
    await queryRunner.query(`ALTER TABLE "semantic_gaps" DROP COLUMN "form"`);
  }

  /** Adds the column, fills it from each cell's bounds in axis order, requires it, and replaces the survey index with the natural key. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER TABLE "semantic_gaps" ADD "form" text`);
    await queryRunner.query(
      `COMMENT ON COLUMN "semantic_gaps"."form" IS 'The label of the cell: each axis with its bin out of its bins'`,
    );
    // 🏷️ The same text the survey writes; a sempientor-core test pins that they agree.
    await queryRunner.query(
      `UPDATE "semantic_gaps" SET "form" = (SELECT string_agg(concat("semantic_gaps"."cell" -> 'bounds' -> i.place ->> 'axis', ':', "semantic_gaps"."cell" -> 'bounds' -> i.place ->> 'bin', '/', "semantic_gaps"."cell" -> 'bounds' -> i.place ->> 'bins'), ' | ' ORDER BY i.place) FROM generate_series(0, jsonb_array_length("semantic_gaps"."cell" -> 'bounds') - 1) AS i (place))`,
    );
    await queryRunner.query(
      `ALTER TABLE "semantic_gaps" ADD CONSTRAINT "semantic_gaps_form_not_null" NOT NULL "form" NOT VALID`,
    );
    await queryRunner.query(
      `ALTER TABLE "semantic_gaps" VALIDATE CONSTRAINT "semantic_gaps_form_not_null"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "semantic_gaps_natural_key" ON "semantic_gaps" ("survey_id", "form")`,
    );
    await queryRunner.query(
      `ALTER TABLE "semantic_gaps" ADD CONSTRAINT "semantic_gaps_natural_key" UNIQUE USING INDEX "semantic_gaps_natural_key"`,
    );
    await queryRunner.query(`DROP INDEX "semantic_gaps_survey_id"`);
  }
}
