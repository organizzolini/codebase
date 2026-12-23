import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Sets the role's default `search_path`, since the API's SQL names no schema and
 * PgBouncer drops the startup parameter that would set it.
 */
export class Migration1797988000000 implements MigrationInterface {
  name = "Migration1797988000000";

  /**
   *
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER ROLE enumerrans_username RESET search_path`);
  }

  /**
   *
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER ROLE enumerrans_username SET search_path TO enumerrans`,
    );
  }
}
