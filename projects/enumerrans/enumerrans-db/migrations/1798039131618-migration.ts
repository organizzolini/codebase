import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Writes the DuckLake copy delta-encoded (Parquet version 2) and uncompressed,
 * so a whole column reads in half the time, and marks it to be written again.
 */
export class Migration1798039131618 implements MigrationInterface {
  name = "Migration1798039131618";

  /** Back to DuckLake's version 1 and Snappy, at the next ingest. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`set local lock_timeout = '10s'`);
    await queryRunner.query(`set local statement_timeout = '5min'`);
    await queryRunner.query(
      `call ducklake.set_option('parquet_version', 1, 'enumerrans_analytical'::regnamespace)`,
    );
    await queryRunner.query(
      `call ducklake.set_option('parquet_compression', 'snappy', 'enumerrans_analytical'::regnamespace)`,
    );
    await queryRunner.query(
      `insert into enumerrans_analytical.ingest_changes default values`,
    );
  }

  /** Set on the schema, since a rebuilt table drops its own options. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`set local lock_timeout = '10s'`);
    await queryRunner.query(`set local statement_timeout = '5min'`);
    await queryRunner.query(
      `call ducklake.set_option('parquet_version', 2, 'enumerrans_analytical'::regnamespace)`,
    );
    await queryRunner.query(
      `call ducklake.set_option('parquet_compression', 'uncompressed', 'enumerrans_analytical'::regnamespace)`,
    );
    await queryRunner.query(
      `insert into enumerrans_analytical.ingest_changes default values`,
    );
  }
}
