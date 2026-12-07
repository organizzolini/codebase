import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Names each natural key `<table>_natural_key`, so a merge finds it: renames the unique indexes of groups, dimensions, measures, metrics and filters, and adds one over the id of tags and metric expressions, whose rows no column identifies. The filters index stays `NULLS NOT DISTINCT`, which TypeORM cannot declare, so two NULLs match. No data changes.
 */
export class Migration1796400000000 implements MigrationInterface {
  name = "Migration1796400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER INDEX "dimensions_slug" RENAME TO "dimensions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "filters_key" RENAME TO "filters_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "groups_slug" RENAME TO "groups_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "measures_slug" RENAME TO "measures_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "metrics_slug" RENAME TO "metrics_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions"  ("id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tags_natural_key" ON "tags"  ("id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP INDEX "tags_natural_key"`);
    await queryRunner.query(`DROP INDEX "metric_expressions_natural_key"`);
    await queryRunner.query(
      `ALTER INDEX "metrics_natural_key" RENAME TO "metrics_slug"`,
    );
    await queryRunner.query(
      `ALTER INDEX "measures_natural_key" RENAME TO "measures_slug"`,
    );
    await queryRunner.query(
      `ALTER INDEX "groups_natural_key" RENAME TO "groups_slug"`,
    );
    await queryRunner.query(
      `ALTER INDEX "filters_natural_key" RENAME TO "filters_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "dimensions_natural_key" RENAME TO "dimensions_slug"`,
    );
  }
}
