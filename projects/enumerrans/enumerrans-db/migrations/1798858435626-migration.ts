import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Declares four natural-key indexes as unique constraints, reusing each index, and comments every entity's table. Moves no row.
 */
export class Migration1798858435626 implements MigrationInterface {
  name = "Migration1798858435626";

  /** Turns the constraints back into indexes and drops the table comments. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."aliquot_edges" IS NULL`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."divisor_edges" IS NULL`,
    );
    await queryRunner.query(`COMMENT ON TABLE "enumerrans"."measures" IS NULL`);
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."metric_expressions" IS NULL`,
    );
    await queryRunner.query(`COMMENT ON TABLE "enumerrans"."metrics" IS NULL`);
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."number_tags" IS NULL`,
    );
    await queryRunner.query(`COMMENT ON TABLE "enumerrans"."numbers" IS NULL`);
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."oeis_sequences" IS NULL`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."tag_oeis_sequences" IS NULL`,
    );
    await queryRunner.query(`COMMENT ON TABLE "enumerrans"."tags" IS NULL`);
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."tags" DROP CONSTRAINT "tags_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tags_natural_key" ON "enumerrans"."tags" ("slug")`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."measures" DROP CONSTRAINT "measures_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "measures_natural_key" ON "enumerrans"."measures" ("slug")`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."metrics" DROP CONSTRAINT "metrics_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metrics_natural_key" ON "enumerrans"."metrics" ("slug")`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."metric_expressions" DROP CONSTRAINT "metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "enumerrans"."metric_expressions" ("path")`,
    );
  }

  /** Adopts each index as a constraint, which builds nothing. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."tags" ADD CONSTRAINT "tags_natural_key" UNIQUE USING INDEX "tags_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."measures" ADD CONSTRAINT "measures_natural_key" UNIQUE USING INDEX "measures_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."metrics" ADD CONSTRAINT "metrics_natural_key" UNIQUE USING INDEX "metrics_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "enumerrans"."metric_expressions" ADD CONSTRAINT "metric_expressions_natural_key" UNIQUE USING INDEX "metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."aliquot_edges" IS 'One next term of an aliquot or quasi-aliquot sequence'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."divisor_edges" IS 'One link from a divisor to its prime multiple'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."measures" IS 'One total over a set of numbers'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."metric_expressions" IS 'One node of a metric''s expression tree'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."metrics" IS 'One number shown for a set of numbers'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."number_tags" IS 'One tag a number carries'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."numbers" IS 'One whole number and its computed fields'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."oeis_sequences" IS 'One OEIS sequence a tag or field cites'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."tag_oeis_sequences" IS 'One OEIS sequence a tag cites'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "enumerrans"."tags" IS 'One category a number can carry'`,
    );
  }
}
