import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the subject categories and the subject supertype, whose slug and order
 * are unique within a category. The timeouts squawk requires are added by hand.
 */

export class Migration1796187965183 implements MigrationInterface {
  name = "Migration1796187965183";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "subject_categories" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_c270cd6ec06c28a9eaa5b3cdc92" UNIQUE ("name"), CONSTRAINT "UQ_326b510d0233b6432b4ad65a2d8" UNIQUE ("slug"), CONSTRAINT "PK_011f23d1efc23600e57d0779636" PRIMARY KEY ("id")); COMMENT ON COLUMN "subject_categories"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "subject_categories"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "subject_categories"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "subject_categories"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "subject_categories"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "subject_categories"."name" IS 'The category''s display name (e.g. ''Tarot Card'')'; COMMENT ON COLUMN "subject_categories"."slug" IS 'The category''s identifier, lower kebab case (e.g. ''tarot-card'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "subject_categories" IS 'A category of subjects'`,
    );
    await queryRunner.query(
      `CREATE TABLE "subjects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(128) NOT NULL, "order" bigint NOT NULL, "slug" character varying(128) NOT NULL, "category_id" uuid NOT NULL, CONSTRAINT "PK_1a023685ac2b051b4e557b0b280" PRIMARY KEY ("id")); COMMENT ON COLUMN "subjects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "subjects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "subjects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "subjects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "subjects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "subjects"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "subjects"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "subjects"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "subjects"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "subjects"."name" IS 'The subject''s display name (e.g. ''The Fool'')'; COMMENT ON COLUMN "subjects"."order" IS 'The subject''s place within its category'; COMMENT ON COLUMN "subjects"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "subjects"."category_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_aa067da0ab3105ff88107559ba" ON "subjects"  ("category_id", "order") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4d2d9d6792bc8fe0bf8d9f84aa" ON "subjects"  ("category_id", "slug") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "subjects" IS 'A subject an affirmation can be about'`,
    );
    await queryRunner.query(
      `ALTER TABLE "subjects" ADD CONSTRAINT "FK_e99f9a3bce8b07c96010346fee4" FOREIGN KEY ("category_id") REFERENCES "subject_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "subjects" DROP CONSTRAINT "FK_e99f9a3bce8b07c96010346fee4"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "subjects" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_4d2d9d6792bc8fe0bf8d9f84aa"`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_aa067da0ab3105ff88107559ba"`,
    );
    await queryRunner.query(`DROP TABLE "subjects"`);
    await queryRunner.query(`COMMENT ON TABLE "subject_categories" IS NULL`);
    await queryRunner.query(`DROP TABLE "subject_categories"`);
  }
}
