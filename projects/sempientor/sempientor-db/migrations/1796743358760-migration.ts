import type { MigrationInterface, QueryRunner } from "typeorm";

/** Records which sense of a word placed each occurrence in its morpheme sense. */
export class Migration1796743358760 implements MigrationInterface {
  name = "Migration1796743358760";

  /** Drops the foreign key, the index and the column. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "FK_84782020baafb948933e38d7e4a"`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."morpheme_sense_members_word_sense_id"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_sense_members"."word_sense_id" IS 'The word sense that placed it here, null if unrecorded'`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP COLUMN "word_sense_id"`,
    );
  }

  /** Adds the nullable column, its index and its foreign key. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD "word_sense_id" uuid`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_sense_members"."word_sense_id" IS 'The word sense that placed it here, null if unrecorded'`,
    );
    await queryRunner.query(
      `CREATE INDEX "morpheme_sense_members_word_sense_id" ON "morpheme_sense_members"  ("word_sense_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "FK_84782020baafb948933e38d7e4a" FOREIGN KEY ("word_sense_id") REFERENCES "senses"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }
}
