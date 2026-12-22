import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds `stars.name`, a star's proper name from the HYG catalog, null until the skyfield is ingested again and for a star without one. `down` drops the column.
 */
export class Migration1798000000000 implements MigrationInterface {
  name = "Migration1798000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER TABLE "stars" ADD "name" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER TABLE "stars" DROP COLUMN "name"`);
  }
}
