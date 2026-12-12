import type { MigrationInterface, QueryRunner } from "typeorm";

/** Splits a morphemization part's morpheme into a root or an affix, and drops the affix morphemes. */
export class Migration1797244800321 implements MigrationInterface {
  name = "Migration1797244800321";

  // Up deletes the prefix and suffix morphemes, so down recreates one only where
  // a part needs it. Declared affixes stay attested. After up, regenerate in this
  // order: `morphemize` (the parts), `discover-affixes` (attested from them),
  // then `survey` (the candidates).
  /** Puts affix parts back on prefix and suffix morphemes, recreating any that is gone. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" DROP CONSTRAINT "morphemization_parts_affix"; ALTER TABLE "morphemization_parts" DROP CONSTRAINT "morphemization_parts_root"; DROP INDEX "sempientor"."morphemization_parts_affix_id"; DROP INDEX "sempientor"."morphemization_parts_root_id"; ALTER TABLE "morphemization_parts" DROP CONSTRAINT "morphemization_parts_root_or_affix"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" ADD "morpheme_id" uuid; UPDATE "morphemization_parts" SET "morpheme_id" = "root_id" WHERE "root_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `INSERT INTO "morphemes" ("id", "language", "form", "kind") SELECT DISTINCT ON ("a"."language", "a"."form", "a"."kind") "a"."id", "a"."language", "a"."form", "a"."kind"::text::"sempientor"."morpheme_kind" FROM "morphemization_parts" "p" JOIN "affixes" "a" ON "a"."id" = "p"."affix_id" ORDER BY "a"."language", "a"."form", "a"."kind", "a"."id" ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "morphemization_parts" "p" SET "morpheme_id" = "m"."id" FROM "affixes" "a" JOIN "morphemes" "m" ON "m"."language" = "a"."language" AND "m"."form" = "a"."form" AND "m"."kind"::text = "a"."kind"::text WHERE "a"."id" = "p"."affix_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" DROP COLUMN "affix_id"; ALTER TABLE "morphemization_parts" DROP COLUMN "root_id"; ${requireColumn("morphemization_parts", "morpheme_id")}`,
    );
    await queryRunner.query(
      `CREATE INDEX "morphemization_parts_morpheme_id" ON "morphemization_parts" ("morpheme_id"); CREATE UNIQUE INDEX "morphemization_parts_id_morpheme" ON "morphemization_parts" ("id", "morpheme_id"); ALTER TABLE "morphemization_parts" ADD CONSTRAINT "FK_42d77a943cc0cd7daa6c0a86979" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morphemization_parts" IS 'One morpheme of a morphemization, at its place in word order'; COMMENT ON COLUMN "morphemization_parts"."morpheme_id" IS 'The morpheme occupying this place'`,
    );
  }

  /** Declares each affix morpheme as an attested affix, splits each part into a root or an affix, then deletes the affix morphemes. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `INSERT INTO "affixes" ("language", "form", "kind", "attested") SELECT "m"."language", "m"."form", "m"."kind"::text::"sempientor"."affix_kind" AS "kind", true AS "attested" FROM "morphemes" "m" WHERE "m"."kind" IN ('prefix', 'suffix') ORDER BY "m"."language", "m"."form", "m"."kind" ON CONFLICT ("language", "form", "kind") DO UPDATE SET "attested" = true, "updated_at" = now() WHERE NOT "affixes"."attested"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" ADD "affix_id" uuid; ALTER TABLE "morphemization_parts" ADD "root_id" uuid`,
    );
    await queryRunner.query(
      `UPDATE "morphemization_parts" "p" SET "affix_id" = "a"."id" FROM "morphemes" "m" JOIN "affixes" "a" ON "a"."language" = "m"."language" AND "a"."form" = "m"."form" AND "a"."kind"::text = "m"."kind"::text WHERE "m"."id" = "p"."morpheme_id" AND "m"."kind" IN ('prefix', 'suffix')`,
    );
    await queryRunner.query(
      `UPDATE "morphemization_parts" SET "root_id" = "morpheme_id" WHERE "affix_id" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" DROP COLUMN "morpheme_id"`,
    );
    await queryRunner.query(
      `UPDATE "candidate_parts" "p" SET "affix_id" = "a"."id", "root_id" = NULL FROM "morphemes" "m" JOIN "affixes" "a" ON "a"."language" = "m"."language" AND "a"."form" = "m"."form" AND "a"."kind"::text = "m"."kind"::text WHERE "m"."id" = "p"."root_id" AND "m"."kind" IN ('prefix', 'suffix')`,
    );
    await queryRunner.query(
      `DELETE FROM "morphemes" WHERE "kind" IN ('prefix', 'suffix')`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" ADD CONSTRAINT "morphemization_parts_root_or_affix" CHECK (("root_id" IS NULL) <> ("affix_id" IS NULL)) NOT VALID; ALTER TABLE "morphemization_parts" VALIDATE CONSTRAINT "morphemization_parts_root_or_affix"`,
    );
    await queryRunner.query(
      `CREATE INDEX "morphemization_parts_affix_id" ON "morphemization_parts" ("affix_id"); CREATE INDEX "morphemization_parts_root_id" ON "morphemization_parts" ("root_id"); ALTER TABLE "morphemization_parts" ADD CONSTRAINT "morphemization_parts_affix" FOREIGN KEY ("affix_id") REFERENCES "affixes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION; ALTER TABLE "morphemization_parts" ADD CONSTRAINT "morphemization_parts_root" FOREIGN KEY ("root_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morphemization_parts" IS 'One root or affix of a morphemization, at its place in word order'; COMMENT ON COLUMN "morphemization_parts"."affix_id" IS 'A prefix or suffix, null for another morpheme'; COMMENT ON COLUMN "morphemization_parts"."root_id" IS 'A root, circumfix, infix or interfix, null for an affix'`,
    );
  }
}

/** Makes a column required without scanning twice: a validated check, then `not null`. */
function requireColumn(table: string, column: string): string {
  const check = `${table}_${column}_required`;

  return `ALTER TABLE "${table}" ADD CONSTRAINT "${check}" CHECK ("${column}" IS NOT NULL) NOT VALID; ALTER TABLE "${table}" VALIDATE CONSTRAINT "${check}"; ALTER TABLE "${table}" ALTER COLUMN "${column}" SET NOT NULL; ALTER TABLE "${table}" DROP CONSTRAINT "${check}"`;
}
