import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Renames `filters.period` to `date` where an earlier version of `1796200000000` ran without doing so, and changes nothing elsewhere. The natural key's index follows the column.
 */
export class Migration1797300000000 implements MigrationInterface {
  name = "Migration1797300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DO $$ BEGIN IF EXISTS (SELECT 1 FROM "information_schema"."columns" WHERE "table_schema" = current_schema() AND "table_name" = 'filters' AND "column_name" = 'period') THEN ALTER TABLE "filters" RENAME COLUMN "period" TO "date"; END IF; END $$`,
    );
  }

  // The migrations before this one already leave the column named `date`.
  public async down(): Promise<void> {
    await Promise.resolve();
  }
}
