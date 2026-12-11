import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Names each natural key `<table>_natural_key`, so a merge finds it: renames the unique indexes over the code of meanders and the key of characteristics. Both columns are NOT NULL, so no NULLS NOT DISTINCT is needed. No data changes.
 */
export class Migration1796600000000 implements MigrationInterface {
  name = "Migration1796600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER INDEX "IDX_7b51623d8d90faf4d98a9a6a12" RENAME TO "characteristics_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_c81def2dd79d9e0b6c15f6c023" RENAME TO "meanders_natural_key"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER INDEX "meanders_natural_key" RENAME TO "IDX_c81def2dd79d9e0b6c15f6c023"`,
    );
    await queryRunner.query(
      `ALTER INDEX "characteristics_natural_key" RENAME TO "IDX_7b51623d8d90faf4d98a9a6a12"`,
    );
  }
}
