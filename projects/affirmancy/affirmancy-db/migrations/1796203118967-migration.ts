import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Makes the subject order unique within a category at commit instead of per
 * row, so a seed can shift or swap orders, and makes the subject name unique
 * within a category. The timeouts squawk requires are added by hand, and the
 * deferrable constraint adopts a prebuilt unique index because squawk bans
 * adding a unique constraint directly.
 */

export class Migration1796203118967 implements MigrationInterface {
  name = "Migration1796203118967";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_aa067da0ab3105ff88107559ba"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_bdb61ee585f683e3e6e57ef00b" ON "subjects"  ("category_id", "name") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "subject_category_order" ON "subjects" ("category_id", "order")`,
    );
    await queryRunner.query(
      `ALTER TABLE "subjects" ADD CONSTRAINT "subject_category_order" UNIQUE USING INDEX "subject_category_order" DEFERRABLE INITIALLY DEFERRED`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "subjects" DROP CONSTRAINT "subject_category_order"`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_bdb61ee585f683e3e6e57ef00b"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_aa067da0ab3105ff88107559ba" ON "subjects" USING btree ("category_id", "order") `,
    );
  }
}
