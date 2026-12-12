import type { MigrationInterface, QueryRunner } from "typeorm";

/** Splits a candidate part's morpheme into a root or an affix. */
export class Migration1797158400123 implements MigrationInterface {
  name = "Migration1797158400123";

  /** Puts affix parts back on affix morphemes recreated from them; nothing is lost. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" DROP CONSTRAINT "candidate_parts_affix"; ALTER TABLE "candidate_parts" DROP CONSTRAINT "candidate_parts_root"; DROP INDEX "sempientor"."candidate_parts_affix_id"; DROP INDEX "sempientor"."candidate_parts_root_id"; ALTER TABLE "candidate_parts" DROP CONSTRAINT "candidate_parts_root_or_affix"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" ADD "morpheme_id" uuid; UPDATE "candidate_parts" SET "morpheme_id" = "root_id" WHERE "root_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `INSERT INTO "morphemes" ("id", "language", "form", "kind") SELECT DISTINCT ON ("a"."language", "a"."form", "a"."kind") "a"."id", "a"."language", "a"."form", "a"."kind"::text::"sempientor"."morpheme_kind" FROM "candidate_parts" "p" JOIN "affixes" "a" ON "a"."id" = "p"."affix_id" ORDER BY "a"."language", "a"."form", "a"."kind", "a"."id" ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "candidate_parts" "p" SET "morpheme_id" = "m"."id" FROM "affixes" "a" JOIN "morphemes" "m" ON "m"."language" = "a"."language" AND "m"."form" = "a"."form" AND "m"."kind"::text = "a"."kind"::text WHERE "a"."id" = "p"."affix_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" DROP COLUMN "affix_id"; ALTER TABLE "candidate_parts" DROP COLUMN "root_id"; ${requireColumn("candidate_parts", "morpheme_id")}`,
    );
    await queryRunner.query(
      `CREATE INDEX "candidate_parts_morpheme_id" ON "candidate_parts" ("morpheme_id"); ALTER TABLE "candidate_parts" ADD CONSTRAINT "FK_5e16a346b798e6cfae44023407f" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "candidate_parts" IS 'One morpheme of a candidate and the sense applied, in word order'; COMMENT ON COLUMN "candidate_parts"."candidate_id" IS 'The candidate this morpheme composes'; COMMENT ON COLUMN "candidate_parts"."morpheme_id" IS 'The morpheme occupying this place'; COMMENT ON COLUMN "candidate_parts"."position" IS 'Zero-based place of the morpheme in word order'`,
    );
  }

  /** Splits a part's morpheme into a root or an affix; drops affix morphemes no morphemization uses. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" ADD "affix_id" uuid; ALTER TABLE "candidate_parts" ADD "root_id" uuid`,
    );
    await queryRunner.query(
      `UPDATE "candidate_parts" "p" SET "affix_id" = "a"."id" FROM "affixes" "a" WHERE "a"."id" = "p"."morpheme_id"`,
    );
    await queryRunner.query(
      `UPDATE "candidate_parts" SET "root_id" = "morpheme_id" WHERE "affix_id" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" DROP COLUMN "morpheme_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidate_parts" ADD CONSTRAINT "candidate_parts_root_or_affix" CHECK (("root_id" IS NULL) <> ("affix_id" IS NULL)) NOT VALID; ALTER TABLE "candidate_parts" VALIDATE CONSTRAINT "candidate_parts_root_or_affix"`,
    );
    await queryRunner.query(
      `CREATE INDEX "candidate_parts_affix_id" ON "candidate_parts" ("affix_id"); CREATE INDEX "candidate_parts_root_id" ON "candidate_parts" ("root_id"); ALTER TABLE "candidate_parts" ADD CONSTRAINT "candidate_parts_affix" FOREIGN KEY ("affix_id") REFERENCES "affixes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION; ALTER TABLE "candidate_parts" ADD CONSTRAINT "candidate_parts_root" FOREIGN KEY ("root_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `DELETE FROM "morphemes" "m" WHERE "m"."kind" IN ('prefix', 'suffix') AND NOT EXISTS (SELECT 1 FROM "morphemization_parts" "z" WHERE "z"."morpheme_id" = "m"."id") AND NOT EXISTS (SELECT 1 FROM "candidate_parts" "p" WHERE "p"."root_id" = "m"."id")`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "candidate_parts" IS 'One root or affix of a candidate and the sense applied, in word order'; COMMENT ON COLUMN "candidate_parts"."affix_id" IS 'The affix occupying this place, null for a root'; COMMENT ON COLUMN "candidate_parts"."candidate_id" IS 'The candidate this part composes'; COMMENT ON COLUMN "candidate_parts"."position" IS 'Zero-based place of the part in word order'; COMMENT ON COLUMN "candidate_parts"."root_id" IS 'The root morpheme occupying this place, null for an affix'`,
    );
  }
}

/** Makes a column required without scanning twice: a validated check, then `not null`. */
function requireColumn(table: string, column: string): string {
  const check = `${table}_${column}_required`;

  return `ALTER TABLE "${table}" ADD CONSTRAINT "${check}" CHECK ("${column}" IS NOT NULL) NOT VALID; ALTER TABLE "${table}" VALIDATE CONSTRAINT "${check}"; ALTER TABLE "${table}" ALTER COLUMN "${column}" SET NOT NULL; ALTER TABLE "${table}" DROP CONSTRAINT "${check}"`;
}
