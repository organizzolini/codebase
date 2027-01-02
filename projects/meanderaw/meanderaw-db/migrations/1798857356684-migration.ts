import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Declares two natural-key indexes as unique constraints, reusing each index, and comments the three tables. Moves no row.
 */
export class Migration1798857356684 implements MigrationInterface {
  name = "Migration1798857356684";

  /** Turns the constraints back into indexes and drops the table comments. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`COMMENT ON TABLE "meanderaw"."meanders" IS NULL`);
    await queryRunner.query(
      `COMMENT ON TABLE "meanderaw"."attributes" IS NULL`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "meanderaw"."attribute_expressions" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meanders" DROP CONSTRAINT "meanders_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "meanders_natural_key" ON "meanderaw"."meanders" ("code")`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" DROP CONSTRAINT "attribute_expressions_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "attribute_expressions_natural_key" ON "meanderaw"."attribute_expressions" ("id")`,
    );
  }

  /** Adopts each index as a constraint, which builds nothing. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meanders" ADD CONSTRAINT "meanders_natural_key" UNIQUE USING INDEX "meanders_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" ADD CONSTRAINT "attribute_expressions_natural_key" UNIQUE USING INDEX "attribute_expressions_natural_key"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "meanderaw"."meanders" IS 'One meander, addressed by its Code'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "meanderaw"."attributes" IS 'One attribute root, field or value'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "meanderaw"."attribute_expressions" IS 'One node of a combined attribute''s expression tree'`,
    );
  }
}
