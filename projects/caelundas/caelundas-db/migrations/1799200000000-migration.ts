import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Renames the Event Type attribute to Kind, in its values' keys too. No event is lost.
 */
export class Migration1799200000000 implements MigrationInterface {
  name = "Migration1799200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // It and its values keep their ids and links under their new keys.
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'kind', "name" = 'Kind', "slug" = 'kind' WHERE "key" = 'event-type'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = replace("key", 'event-type_', 'kind_') WHERE starts_with("key", 'event-type_')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'event-type', "name" = 'Event Type', "slug" = 'event-type' WHERE "key" = 'kind'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = replace("key", 'kind_', 'event-type_') WHERE starts_with("key", 'kind_')`,
    );
  }
}
