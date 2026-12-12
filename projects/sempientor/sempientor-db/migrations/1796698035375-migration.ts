import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates and drops the index on the morpheme of each morphemization part. */
export class Migration1796698035375 implements MigrationInterface {
  name = "Migration1796698035375";

  /** Drops the index. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "sempientor"."morphemization_parts_morpheme_id"`,
    );
  }

  /** Creates the index. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE INDEX "morphemization_parts_morpheme_id" ON "morphemization_parts"  ("morpheme_id") `,
    );
  }
}
