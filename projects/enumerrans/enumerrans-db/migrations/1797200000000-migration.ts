import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Gives each metric expression node a natural key, its path, so a rerun of the ingest keeps every id.
 *
 * Expression nodes are derived data, so up deletes the existing trees, which the next ingest rebuilds.
 */
export class Migration1797200000000 implements MigrationInterface {
  name = "Migration1797200000000";

  /**
   *
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "enumerrans"."metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" DROP COLUMN "path"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions" ("id")`,
    );
  }

  /**
   *
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DELETE FROM "metric_expressions"`);
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" ADD "path" text NOT NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "enumerrans"."metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions" ("path")`,
    );
  }
}
