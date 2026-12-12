import type { MigrationInterface, QueryRunner } from "typeorm";

/** Moves the sense column to the affix and rekeys sense members from morphemization parts to word affixes. */
export class Migration1797066391777 implements MigrationInterface {
  name = "Migration1797066391777";

  /**
   * Keys members to parts again. One whose affix has no part is dropped;
   * `induce` regenerates it.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_affix_word"; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_sense"; ALTER TABLE "morpheme_senses" DROP CONSTRAINT "morpheme_senses_affix"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD "morpheme_id" uuid; UPDATE "morpheme_senses" SET "morpheme_id" = "affix_id"; ALTER TABLE "morpheme_senses" ADD CONSTRAINT "morpheme_senses_morpheme_id_required" CHECK ("morpheme_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_senses" VALIDATE CONSTRAINT "morpheme_senses_morpheme_id_required"; ALTER TABLE "morpheme_senses" ALTER COLUMN "morpheme_id" SET NOT NULL; ALTER TABLE "morpheme_senses" DROP CONSTRAINT "morpheme_senses_morpheme_id_required"; ALTER TABLE "morpheme_senses" DROP COLUMN "affix_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD "morpheme_id" uuid; ALTER TABLE "morpheme_sense_members" ADD "morphemization_part_id" uuid; UPDATE "morpheme_sense_members" SET "morpheme_id" = "affix_id"`,
    );
    await queryRunner.query(
      `UPDATE "morpheme_sense_members" "m" SET "morphemization_part_id" = "x"."part_id" FROM (SELECT DISTINCT ON ("l"."id") "l"."id" AS "word_affix_id", "p"."id" AS "part_id" FROM "word_affixes" "l" JOIN "morphemizations" "z" ON "z"."word_id" = "l"."word_id" JOIN "morphemization_parts" "p" ON "p"."morphemization_id" = "z"."id" AND "p"."morpheme_id" = "l"."affix_id" ORDER BY "l"."id", "p"."id") "x" WHERE "x"."word_affix_id" = "m"."word_affix_id"`,
    );
    await queryRunner.query(
      `DELETE FROM "morpheme_sense_members" WHERE "morphemization_part_id" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_morpheme_id_required" CHECK ("morpheme_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_sense_members" VALIDATE CONSTRAINT "morpheme_sense_members_morpheme_id_required"; ALTER TABLE "morpheme_sense_members" ALTER COLUMN "morpheme_id" SET NOT NULL; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_morpheme_id_required"; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_morphemization_part_id_required" CHECK ("morphemization_part_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_sense_members" VALIDATE CONSTRAINT "morpheme_sense_members_morphemization_part_id_required"; ALTER TABLE "morpheme_sense_members" ALTER COLUMN "morphemization_part_id" SET NOT NULL; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_morphemization_part_id_required"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP COLUMN "word_affix_id"; ALTER TABLE "morpheme_sense_members" DROP COLUMN "affix_id"`,
    );
    await queryRunner.query(`DROP INDEX "sempientor"."word_affixes_id_affix"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "morpheme_senses_morpheme_position" ON "morpheme_senses" ("morpheme_id", "position"); ALTER TABLE "morpheme_senses" ADD UNIQUE USING INDEX "morpheme_senses_morpheme_position"; CREATE UNIQUE INDEX "morpheme_senses_id_morpheme" ON "morpheme_senses" ("id", "morpheme_id"); CREATE UNIQUE INDEX "morpheme_sense_members_morphemization_part" ON "morpheme_sense_members" ("morphemization_part_id"); ALTER TABLE "morpheme_sense_members" ADD UNIQUE USING INDEX "morpheme_sense_members_morphemization_part"; CREATE INDEX "morpheme_sense_members_morpheme_id" ON "morpheme_sense_members" ("morpheme_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8" FOREIGN KEY ("morpheme_id") REFERENCES "affixes"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "FK_15f9f92589ea4f6d2a6b7d82376" FOREIGN KEY ("sense_id", "morpheme_id") REFERENCES "morpheme_senses"("id","morpheme_id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "FK_11559e269c2c96221501df6f94f" FOREIGN KEY ("morphemization_part_id", "morpheme_id") REFERENCES "morphemization_parts"("id","morpheme_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."morpheme_id" IS 'The affix this is a sense of'; COMMENT ON TABLE "morpheme_sense_members" IS 'The induced sense of an affix realized by one word''s occurrence'; COMMENT ON COLUMN "morpheme_sense_members"."morpheme_id" IS 'The affix of the sense, sharing the part''s morpheme id'; COMMENT ON COLUMN "morpheme_sense_members"."sense_id" IS 'The induced sense the occurrence realizes'; COMMENT ON COLUMN "morpheme_sense_members"."morphemization_part_id" IS 'The occurrence of the morpheme in a word'`,
    );
  }

  /** Moves the sense column to the affix, then keys members to word affixes, keeping one per word affix. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "FK_11559e269c2c96221501df6f94f"; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "FK_15f9f92589ea4f6d2a6b7d82376"; ALTER TABLE "morpheme_senses" DROP CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD "affix_id" uuid; UPDATE "morpheme_senses" SET "affix_id" = "morpheme_id"; ALTER TABLE "morpheme_senses" ADD CONSTRAINT "morpheme_senses_affix_id_required" CHECK ("affix_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_senses" VALIDATE CONSTRAINT "morpheme_senses_affix_id_required"; ALTER TABLE "morpheme_senses" ALTER COLUMN "affix_id" SET NOT NULL; ALTER TABLE "morpheme_senses" DROP CONSTRAINT "morpheme_senses_affix_id_required"; ALTER TABLE "morpheme_senses" DROP COLUMN "morpheme_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD "affix_id" uuid; ALTER TABLE "morpheme_sense_members" ADD "word_affix_id" uuid; UPDATE "morpheme_sense_members" SET "affix_id" = "morpheme_id"`,
    );
    await queryRunner.query(
      `UPDATE "morpheme_sense_members" "m" SET "word_affix_id" = "l"."id" FROM "morphemization_parts" "p" JOIN "morphemizations" "z" ON "z"."id" = "p"."morphemization_id" JOIN "word_affixes" "l" ON "l"."word_id" = "z"."word_id" AND "l"."affix_id" = "p"."morpheme_id" WHERE "p"."id" = "m"."morphemization_part_id"`,
    );
    await queryRunner.query(
      `DELETE FROM "morpheme_sense_members" WHERE "word_affix_id" IS NULL; DELETE FROM "morpheme_sense_members" "m" USING "morpheme_sense_members" "d" WHERE "d"."word_affix_id" = "m"."word_affix_id" AND "d"."id" < "m"."id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_affix_id_required" CHECK ("affix_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_sense_members" VALIDATE CONSTRAINT "morpheme_sense_members_affix_id_required"; ALTER TABLE "morpheme_sense_members" ALTER COLUMN "affix_id" SET NOT NULL; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_affix_id_required"; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_word_affix_id_required" CHECK ("word_affix_id" IS NOT NULL) NOT VALID; ALTER TABLE "morpheme_sense_members" VALIDATE CONSTRAINT "morpheme_sense_members_word_affix_id_required"; ALTER TABLE "morpheme_sense_members" ALTER COLUMN "word_affix_id" SET NOT NULL; ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "morpheme_sense_members_word_affix_id_required"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP COLUMN "morphemization_part_id"; ALTER TABLE "morpheme_sense_members" DROP COLUMN "morpheme_id"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "word_affixes_id_affix" ON "word_affixes" ("id", "affix_id"); CREATE UNIQUE INDEX "morpheme_senses_affix_position" ON "morpheme_senses" ("affix_id", "position"); ALTER TABLE "morpheme_senses" ADD UNIQUE USING INDEX "morpheme_senses_affix_position"; CREATE UNIQUE INDEX "morpheme_senses_id_affix" ON "morpheme_senses" ("id", "affix_id"); CREATE UNIQUE INDEX "morpheme_sense_members_word_affix" ON "morpheme_sense_members" ("word_affix_id"); ALTER TABLE "morpheme_sense_members" ADD UNIQUE USING INDEX "morpheme_sense_members_word_affix"; CREATE INDEX "morpheme_sense_members_affix_id" ON "morpheme_sense_members" ("affix_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD CONSTRAINT "morpheme_senses_affix" FOREIGN KEY ("affix_id") REFERENCES "affixes"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_sense" FOREIGN KEY ("sense_id", "affix_id") REFERENCES "morpheme_senses"("id","affix_id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "morpheme_sense_members_affix_word" FOREIGN KEY ("word_affix_id", "affix_id") REFERENCES "word_affixes"("id","affix_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."affix_id" IS 'The affix this is a sense of'; COMMENT ON TABLE "morpheme_sense_members" IS 'The induced sense of an affix realized by one word bearing it'; COMMENT ON COLUMN "morpheme_sense_members"."affix_id" IS 'The affix of the sense, shared with the word affix'; COMMENT ON COLUMN "morpheme_sense_members"."sense_id" IS 'The induced sense the word affix realizes'; COMMENT ON COLUMN "morpheme_sense_members"."word_affix_id" IS 'The word bearing the affix, with its stem'`,
    );
  }
}
