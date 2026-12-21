import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the roaringbitmap extension in the enumerrans schema, where its functions resolve. */
export class Migration1797114638828 implements MigrationInterface {
  name = "Migration1797114638828";

  /** Leaves the extension in place, since the superuser owns it and it is shared by the image. */
  public async down(): Promise<void> {
    // The extension stays: the superuser created it before any migration ran.
  }

  /** Creates the extension in the enumerrans schema when the superuser has not already. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE EXTENSION IF NOT EXISTS roaringbitmap SCHEMA enumerrans`,
    );
  }
}
