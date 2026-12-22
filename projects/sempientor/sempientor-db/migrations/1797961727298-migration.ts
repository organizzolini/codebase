import type { MigrationInterface, QueryRunner } from "typeorm";

/** Stores each coinage's last affix sense, filled for existing coinages, and indexes a survey's coinages by it and score. */
export class Migration1797961727298 implements MigrationInterface {
  name = "Migration1797961727298";

  /** Drops the foreign key, the index and the column. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "coinages" DROP CONSTRAINT "FK_fb17c6a1bd3cc3641e508868930"; DROP INDEX "sempientor"."coinages_survey_last_sense_score"; ALTER TABLE "coinages" DROP COLUMN "last_sense_id"`,
    );
  }

  /** Adds the column, fills it from each coinage's parts, then adds the index and the foreign key. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    // ⏳ The fill rewrites every coinage: 16 million took about 97 minutes at a measured 200,000 per 72 seconds.
    await queryRunner.query(`SET LOCAL statement_timeout = '6h'`);
    await queryRunner.query(
      `ALTER TABLE "coinages" ADD "last_sense_id" uuid; COMMENT ON COLUMN "coinages"."last_sense_id" IS 'The sense of the last affix with one, the list it ranks in'`,
    );
    // 🧮 A survey stores a root and one affix per coinage, so its one part with a sense is the last.
    await queryRunner.query(
      `UPDATE "coinages" AS "c" SET "last_sense_id" = "p"."sense_id" FROM "coinage_parts" AS "p" WHERE "p"."coinage_id" = "c"."id" AND "p"."sense_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "coinages_survey_last_sense_score" ON "coinages" ("survey_id", "last_sense_id", "score", "id"); ALTER TABLE "coinages" ADD CONSTRAINT "FK_fb17c6a1bd3cc3641e508868930" FOREIGN KEY ("last_sense_id") REFERENCES "morpheme_senses"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }
}
