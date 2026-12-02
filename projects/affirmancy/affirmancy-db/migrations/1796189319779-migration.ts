import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the element, color, metal, gemstone, number and Kabbalah world tables and
 * the season, time of day, direction and element operator lookups, and adds the sign
 * to element and planet to metal links. The timeouts squawk requires are added by hand.
 */

export class Migration1796189319779 implements MigrationInterface {
  name = "Migration1796189319779";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "colors" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_9e78bc8135deddb6e3cdceebc1" UNIQUE ("subject_id"), CONSTRAINT "PK_3a62edc12d29307872ab1777ced" PRIMARY KEY ("id")); COMMENT ON COLUMN "colors"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "colors"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "colors"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "colors"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "colors"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "colors"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "colors" IS 'The typed row of a color subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "directions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_a6080721aab2adea433a8b8fde4" UNIQUE ("name"), CONSTRAINT "PK_f619ca47644a835bd091e8b9814" PRIMARY KEY ("id")); COMMENT ON COLUMN "directions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "directions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "directions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "directions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "directions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "directions"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "directions"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "directions"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "directions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "directions"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "directions" IS 'A compass direction'`,
    );
    await queryRunner.query(
      `CREATE TABLE "element_compositions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "element_id" uuid NOT NULL, "first_element_id" uuid NOT NULL, "operator_id" uuid NOT NULL, "second_element_id" uuid NOT NULL, CONSTRAINT "REL_040be74c13a1814bf2955427d5" UNIQUE ("element_id"), CONSTRAINT "PK_f9df276f5311f519585a1777eb8" PRIMARY KEY ("id")); COMMENT ON COLUMN "element_compositions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_compositions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "element_compositions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "element_compositions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "element_compositions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "element_compositions"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_compositions"."first_element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_compositions"."operator_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_compositions"."second_element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "element_compositions" IS 'The two primary elements and the operator a compound element is made of'`,
    );
    await queryRunner.query(
      `CREATE TABLE "element_operators" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_33c9f50056106a8aed107ac7e80" UNIQUE ("name"), CONSTRAINT "PK_e0a38c11bb4e992bbb1845d0e19" PRIMARY KEY ("id")); COMMENT ON COLUMN "element_operators"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_operators"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "element_operators"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "element_operators"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "element_operators"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "element_operators"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "element_operators"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "element_operators"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "element_operators" IS 'An element operator'`,
    );
    await queryRunner.query(
      `CREATE TABLE "elements" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "direction_id" uuid, "operator_id" uuid, "season_id" uuid, "time_of_day_id" uuid, "world_id" uuid, CONSTRAINT "REL_ff52a1f66fa8fdcc3f38739021" UNIQUE ("subject_id"), CONSTRAINT "PK_8ddc95518584d13bd838fe99a77" PRIMARY KEY ("id")); COMMENT ON COLUMN "elements"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "elements"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "elements"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "elements"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "elements"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."direction_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."operator_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."season_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."time_of_day_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."world_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "elements" IS 'The typed row of an element subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "gemstones" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "month" bigint NOT NULL, "subject_id" uuid NOT NULL, "color_id" uuid NOT NULL, CONSTRAINT "REL_798553243bf8a0da9bdb7288b5" UNIQUE ("subject_id"), CONSTRAINT "gemstone_month_range" CHECK ("month" BETWEEN 1 AND 12), CONSTRAINT "PK_e8d823dfbb540f45034a543fff6" PRIMARY KEY ("id")); COMMENT ON COLUMN "gemstones"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "gemstones"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "gemstones"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "gemstones"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "gemstones"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "gemstones"."month" IS 'The birth month, 1 (January) to 12 (December)'; COMMENT ON COLUMN "gemstones"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "gemstones"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "gemstones" IS 'The typed row of a gemstone subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "kabbalah_worlds" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_545ca854d8cab41c89a5962606" UNIQUE ("subject_id"), CONSTRAINT "PK_3e01d226fc2c936bb4bf1d69250" PRIMARY KEY ("id")); COMMENT ON COLUMN "kabbalah_worlds"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "kabbalah_worlds"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "kabbalah_worlds"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "kabbalah_worlds"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "kabbalah_worlds"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "kabbalah_worlds"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "kabbalah_worlds" IS 'The typed row of a Kabbalah world subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "metals" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_127f3cd2ab3b8e9f04a8eaf501" UNIQUE ("subject_id"), CONSTRAINT "PK_5f7546a77e580819aeaab9ea2a8" PRIMARY KEY ("id")); COMMENT ON COLUMN "metals"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "metals"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "metals"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "metals"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "metals"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "metals"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "metals" IS 'The typed row of a metal subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "numbers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_fe2e603996c3c7df741cb9e6ea" UNIQUE ("subject_id"), CONSTRAINT "PK_9d74c17d679ae3b50f5251ef762" PRIMARY KEY ("id")); COMMENT ON COLUMN "numbers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "numbers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "numbers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "numbers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "numbers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "numbers"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "numbers" IS 'The typed row of a number subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "seasons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_72fcc25659fefafe9afc816844a" UNIQUE ("name"), CONSTRAINT "PK_cb8ed53b5fe109dcd4a4449ec9d" PRIMARY KEY ("id")); COMMENT ON COLUMN "seasons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "seasons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "seasons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "seasons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "seasons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "seasons"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "seasons"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "seasons"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "seasons"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "seasons"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "seasons" IS 'A season or festival season'`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_of_days" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_a6c39d510030e08ced5bb8c4fa8" UNIQUE ("name"), CONSTRAINT "PK_bd2c3064cb4092785707c419b50" PRIMARY KEY ("id")); COMMENT ON COLUMN "time_of_days"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "time_of_days"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "time_of_days"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "time_of_days"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "time_of_days"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "time_of_days"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "time_of_days"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "time_of_days"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "time_of_days" IS 'A time of day'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" ADD "metal_id" uuid`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "astrology_planets"."metal_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD "element_id" uuid`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "astrology_signs"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" ADD CONSTRAINT "FK_f3918cf355f1581a05c546b8038" FOREIGN KEY ("metal_id") REFERENCES "metals"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_92fad699452df2d74d06728dc08" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "colors" ADD CONSTRAINT "FK_9e78bc8135deddb6e3cdceebc13" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" ADD CONSTRAINT "FK_040be74c13a1814bf2955427d5e" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" ADD CONSTRAINT "FK_3ec83a2c11cf19293cec396b863" FOREIGN KEY ("first_element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" ADD CONSTRAINT "FK_e4330a32b5be0a9e1d1e042be3f" FOREIGN KEY ("operator_id") REFERENCES "element_operators"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" ADD CONSTRAINT "FK_a5991c61dfd1238e837adb1e92c" FOREIGN KEY ("second_element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_ff52a1f66fa8fdcc3f38739021a" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_2ea88eb1c6a0d40407962b683b6" FOREIGN KEY ("direction_id") REFERENCES "directions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_ef82f596baff0afffc73d348fe5" FOREIGN KEY ("operator_id") REFERENCES "element_operators"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_98b8057eab7c17f78302eaaddc5" FOREIGN KEY ("season_id") REFERENCES "seasons"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_ffb5ce3acc1693f529613fa012e" FOREIGN KEY ("time_of_day_id") REFERENCES "time_of_days"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" ADD CONSTRAINT "FK_e0c33dcf44c4faa9b6c87cf02d9" FOREIGN KEY ("world_id") REFERENCES "kabbalah_worlds"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD CONSTRAINT "FK_798553243bf8a0da9bdb7288b50" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD CONSTRAINT "FK_90020a8c81f8c28683f825b24ad" FOREIGN KEY ("color_id") REFERENCES "colors"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "kabbalah_worlds" ADD CONSTRAINT "FK_545ca854d8cab41c89a5962606b" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metals" ADD CONSTRAINT "FK_127f3cd2ab3b8e9f04a8eaf501d" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "numbers" ADD CONSTRAINT "FK_fe2e603996c3c7df741cb9e6eac" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "numbers" DROP CONSTRAINT "FK_fe2e603996c3c7df741cb9e6eac"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metals" DROP CONSTRAINT "FK_127f3cd2ab3b8e9f04a8eaf501d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "kabbalah_worlds" DROP CONSTRAINT "FK_545ca854d8cab41c89a5962606b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP CONSTRAINT "FK_90020a8c81f8c28683f825b24ad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP CONSTRAINT "FK_798553243bf8a0da9bdb7288b50"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_e0c33dcf44c4faa9b6c87cf02d9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_ffb5ce3acc1693f529613fa012e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_98b8057eab7c17f78302eaaddc5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_ef82f596baff0afffc73d348fe5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_2ea88eb1c6a0d40407962b683b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "elements" DROP CONSTRAINT "FK_ff52a1f66fa8fdcc3f38739021a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" DROP CONSTRAINT "FK_a5991c61dfd1238e837adb1e92c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" DROP CONSTRAINT "FK_e4330a32b5be0a9e1d1e042be3f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" DROP CONSTRAINT "FK_3ec83a2c11cf19293cec396b863"`,
    );
    await queryRunner.query(
      `ALTER TABLE "element_compositions" DROP CONSTRAINT "FK_040be74c13a1814bf2955427d5e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "colors" DROP CONSTRAINT "FK_9e78bc8135deddb6e3cdceebc13"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_92fad699452df2d74d06728dc08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" DROP CONSTRAINT "FK_f3918cf355f1581a05c546b8038"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "astrology_signs"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP COLUMN "element_id"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "astrology_planets"."metal_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" DROP COLUMN "metal_id"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "time_of_days" IS NULL`);
    await queryRunner.query(`DROP TABLE "time_of_days"`);
    await queryRunner.query(`COMMENT ON TABLE "seasons" IS NULL`);
    await queryRunner.query(`DROP TABLE "seasons"`);
    await queryRunner.query(`COMMENT ON TABLE "numbers" IS NULL`);
    await queryRunner.query(`DROP TABLE "numbers"`);
    await queryRunner.query(`COMMENT ON TABLE "metals" IS NULL`);
    await queryRunner.query(`DROP TABLE "metals"`);
    await queryRunner.query(`COMMENT ON TABLE "kabbalah_worlds" IS NULL`);
    await queryRunner.query(`DROP TABLE "kabbalah_worlds"`);
    await queryRunner.query(`COMMENT ON TABLE "gemstones" IS NULL`);
    await queryRunner.query(`DROP TABLE "gemstones"`);
    await queryRunner.query(`COMMENT ON TABLE "elements" IS NULL`);
    await queryRunner.query(`DROP TABLE "elements"`);
    await queryRunner.query(`COMMENT ON TABLE "element_operators" IS NULL`);
    await queryRunner.query(`DROP TABLE "element_operators"`);
    await queryRunner.query(`COMMENT ON TABLE "element_compositions" IS NULL`);
    await queryRunner.query(`DROP TABLE "element_compositions"`);
    await queryRunner.query(`COMMENT ON TABLE "directions" IS NULL`);
    await queryRunner.query(`DROP TABLE "directions"`);
    await queryRunner.query(`COMMENT ON TABLE "colors" IS NULL`);
    await queryRunner.query(`DROP TABLE "colors"`);
  }
}
