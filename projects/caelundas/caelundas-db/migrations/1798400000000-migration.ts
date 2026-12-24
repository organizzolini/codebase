import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds `tags.section`, the menu heading of a field or the section of a value, null until the CLI writes it, on the analytical copy too.
 */
export class Migration1798400000000 implements MigrationInterface {
  name = "Migration1798400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // Earlier migrations in this transaction may leave tag checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(`ALTER TABLE "tags" ADD "section" text`);
    await queryRunner.query(
      `ALTER TABLE "caelundas_analytical"."tags" ADD "section" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "caelundas_analytical"."tags" DROP COLUMN "section"`,
    );
    await queryRunner.query(`ALTER TABLE "tags" DROP COLUMN "section"`);
  }
}
