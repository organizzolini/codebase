import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the affixes and their word links, and moves the induced affix senses from the morphemes to the affixes. */
export class Migration1796931113421 implements MigrationInterface {
  name = "Migration1796931113421";

  /** Restores the morphemes the senses need and drops the affix tables. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `COMMENT ON TABLE "morpheme_senses" IS 'One induced sense of a morpheme, with its induced definition'; COMMENT ON COLUMN "morpheme_senses"."morpheme_id" IS 'The morpheme this is a sense of'; COMMENT ON COLUMN "morpheme_senses"."position" IS 'Zero-based place of the sense among its morpheme''s senses'; COMMENT ON TABLE "morpheme_sense_members" IS 'The induced sense of a morpheme realized by one word''s occurrence'; COMMENT ON COLUMN "morpheme_sense_members"."morpheme_id" IS 'The morpheme both the part and the sense are of'`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" DROP CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8"`,
    );
    await queryRunner.query(
      `INSERT INTO "morphemes" ("id", "language", "form", "kind") SELECT "a"."id", "a"."language", "a"."form", "a"."kind"::text::"sempientor"."morpheme_kind" AS "kind" FROM "affixes" "a" WHERE "a"."id" IN (SELECT "s"."morpheme_id" FROM "morpheme_senses" "s") ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `DELETE FROM "morpheme_senses" WHERE "morpheme_senses"."morpheme_id" NOT IN (SELECT "id" FROM "morphemes")`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "word_affixes" DROP CONSTRAINT "FK_32c21ba8bb32b7a7b005f50a266"; ALTER TABLE "word_affixes" DROP CONSTRAINT "FK_8f2558459b1969be2aeb25a9777"`,
    );
    await queryRunner.query(
      `ALTER TABLE "word_affixes" DROP CONSTRAINT "FK_13ca4120d47c1ed58a2f074ca23"`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."word_affixes_stem_word_id"`,
    );
    await queryRunner.query(`DROP INDEX "sempientor"."word_affixes_affix_id"`);
    await queryRunner.query(`COMMENT ON TABLE "word_affixes" IS NULL`);
    await queryRunner.query(`DROP TABLE "word_affixes"`);
    await queryRunner.query(`COMMENT ON TABLE "affixes" IS NULL`);
    await queryRunner.query(`DROP TABLE "affixes"`);
    await queryRunner.query(`DROP TYPE "sempientor"."affix_kind"`);
  }

  /** Creates the affix tables, then moves the affix morphemes into them. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Derived rows are deleted, and down does not restore them: affix parts, sense
    // members and undecided candidates. Rerun morphemize, induce and survey.
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."affix_kind" AS ENUM('prefix', 'suffix')`,
    );
    await queryRunner.query(
      `CREATE TABLE "affixes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "attested" boolean NOT NULL DEFAULT false, "form" text NOT NULL, "kind" "sempientor"."affix_kind" NOT NULL, "language" text NOT NULL DEFAULT 'en', "word_count" bigint NOT NULL DEFAULT '0', CONSTRAINT "affixes_natural_key" UNIQUE ("language", "form", "kind"), CONSTRAINT "PK_191be2a918956ca5f4db802c5f3" PRIMARY KEY ("id")); COMMENT ON COLUMN "affixes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affixes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "affixes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "affixes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "affixes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "affixes"."attested" IS 'Whether Wiktionary acknowledges the affix in a word''s etymology'; COMMENT ON COLUMN "affixes"."form" IS 'The spelling of the affix, without hyphens'; COMMENT ON COLUMN "affixes"."kind" IS 'Whether the affix begins or ends the words that bear it'; COMMENT ON COLUMN "affixes"."language" IS 'The language code of the affix, such as en'; COMMENT ON COLUMN "affixes"."word_count" IS 'How many distinct lemmas bear the affix, with a stem left'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "affixes" IS 'An affix: a prefix or suffix form that words in a language share'`,
    );
    await queryRunner.query(
      `CREATE TABLE "word_affixes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "affix_id" uuid NOT NULL, "stem" text NOT NULL, "stem_word_id" uuid, "word_id" uuid NOT NULL, CONSTRAINT "word_affixes_word_affix" UNIQUE ("word_id", "affix_id"), CONSTRAINT "PK_4afa8e46b8291153454ca6866a5" PRIMARY KEY ("id")); COMMENT ON COLUMN "word_affixes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "word_affixes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "word_affixes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "word_affixes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "word_affixes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "word_affixes"."affix_id" IS 'The affix the word bears'; COMMENT ON COLUMN "word_affixes"."stem" IS 'The word''s spelling without the affix'; COMMENT ON COLUMN "word_affixes"."stem_word_id" IS 'The word spelled as the stem, null if there is none'; COMMENT ON COLUMN "word_affixes"."word_id" IS 'The word that bears the affix'`,
    );
    await queryRunner.query(
      `CREATE INDEX "word_affixes_affix_id" ON "word_affixes"  ("affix_id") ; CREATE INDEX "word_affixes_stem_word_id" ON "word_affixes"  ("stem_word_id") ; COMMENT ON TABLE "word_affixes" IS 'A word that bears an affix, with the stem left without it'`,
    );
    await queryRunner.query(
      `ALTER TABLE "word_affixes" ADD CONSTRAINT "FK_13ca4120d47c1ed58a2f074ca23" FOREIGN KEY ("affix_id") REFERENCES "affixes"("id") ON DELETE CASCADE ON UPDATE NO ACTION; ALTER TABLE "word_affixes" ADD CONSTRAINT "FK_32c21ba8bb32b7a7b005f50a266" FOREIGN KEY ("stem_word_id") REFERENCES "words"("id") ON DELETE SET NULL ON UPDATE NO ACTION; ALTER TABLE "word_affixes" ADD CONSTRAINT "FK_8f2558459b1969be2aeb25a9777" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `INSERT INTO "affixes" ("id", "language", "form", "kind", "attested", "word_count") SELECT "m"."id", "m"."language", "m"."form", "m"."kind"::text::"sempientor"."affix_kind" AS "kind", true AS "attested", count(DISTINCT "z"."word_id") AS "word_count" FROM "morphemes" "m" LEFT JOIN "morphemization_parts" "p" ON "p"."morpheme_id" = "m"."id" LEFT JOIN "morphemizations" "z" ON "z"."id" = "p"."morphemization_id" WHERE "m"."kind" IN ('prefix', 'suffix') GROUP BY "m"."id"`,
    );
    await queryRunner.query(
      `INSERT INTO "word_affixes" ("word_id", "affix_id", "stem") SELECT DISTINCT ON ("z"."word_id", "m"."id") "z"."word_id", "m"."id", CASE WHEN "m"."kind" = 'prefix' AND starts_with(lower("w"."lemma"), lower("m"."form")) THEN substr("w"."lemma", length("m"."form") + 1) WHEN "m"."kind" = 'suffix' AND lower(right("w"."lemma", length("m"."form"))) = lower("m"."form") THEN left("w"."lemma", length("w"."lemma") - length("m"."form")) ELSE "w"."lemma" END AS "stem" FROM "morphemes" "m" JOIN "morphemization_parts" "p" ON "p"."morpheme_id" = "m"."id" JOIN "morphemizations" "z" ON "z"."id" = "p"."morphemization_id" JOIN "words" "w" ON "w"."id" = "z"."word_id" WHERE "m"."kind" IN ('prefix', 'suffix') ORDER BY "z"."word_id", "m"."id"`,
    );
    await queryRunner.query(
      `DELETE FROM "morpheme_senses" WHERE "morpheme_senses"."morpheme_id" NOT IN (SELECT "a"."id" FROM "affixes" "a")`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" DROP CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8"; ALTER TABLE "morpheme_senses" ADD CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8" FOREIGN KEY ("morpheme_id") REFERENCES "affixes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `DELETE FROM "candidates" "c" WHERE EXISTS (SELECT 1 FROM "candidate_parts" "cp" JOIN "morphemes" "m" ON "m"."id" = "cp"."morpheme_id" WHERE "cp"."candidate_id" = "c"."id" AND "m"."kind" IN ('prefix', 'suffix')) AND NOT EXISTS (SELECT 1 FROM "review_decisions" "d" WHERE "d"."candidate_id" = "c"."id") AND NOT EXISTS (SELECT 1 FROM "coinages" "k" WHERE "k"."candidate_id" = "c"."id"); DELETE FROM "morphemization_parts" "p" USING "morphemes" "m" WHERE "m"."id" = "p"."morpheme_id" AND "m"."kind" IN ('prefix', 'suffix') AND NOT EXISTS (SELECT 1 FROM "candidate_parts" "cp" WHERE "cp"."morpheme_id" = "m"."id"); DELETE FROM "morphemes" "m" WHERE "m"."kind" IN ('prefix', 'suffix') AND NOT EXISTS (SELECT 1 FROM "candidate_parts" "cp" WHERE "cp"."morpheme_id" = "m"."id")`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morpheme_senses" IS 'One induced sense of an affix, with its induced definition'; COMMENT ON COLUMN "morpheme_senses"."morpheme_id" IS 'The affix this is a sense of'; COMMENT ON COLUMN "morpheme_senses"."position" IS 'Zero-based place of the sense among its affix''s senses'; COMMENT ON TABLE "morpheme_sense_members" IS 'The induced sense of an affix realized by one word''s occurrence'; COMMENT ON COLUMN "morpheme_sense_members"."morpheme_id" IS 'The affix of the sense, sharing the part''s morpheme id'`,
    );
  }
}
