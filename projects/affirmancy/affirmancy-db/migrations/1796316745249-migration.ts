import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the whole schema. Two things are edited by hand: the grammar unique
 * constraint is `NULLS NOT DISTINCT`, which TypeORM cannot declare, and each
 * direction starts with the timeouts squawk wants. Each subject rank and emoji
 * constraint is deferrable, as the generator writes it inline in the table. The
 * affirmation subject type enum is schema-qualified, as the generator writes it.
 */

export class Migration1796316745249 implements MigrationInterface {
  name = "Migration1796316745249";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "aspect_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_084b81adb9fca72117c3d043a09" UNIQUE ("name"), CONSTRAINT "UQ_ed0178f31fc3bf775423a8dca92" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_8010555b6495416b2890e9929cf" PRIMARY KEY ("id")); COMMENT ON COLUMN "aspect_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "aspect_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "aspect_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "aspect_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "aspect_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "aspect_classes"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "aspect_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "aspect_classes"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "aspect_classes" IS 'A class of astrology aspect'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_aspects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "angle" numeric(6,2) NOT NULL, "fraction_denominator" bigint NOT NULL, "fraction_numerator" bigint NOT NULL, "aspect_class_id" uuid NOT NULL, CONSTRAINT "UQ_fa81b28a18b7503f42745888760" UNIQUE ("name"), CONSTRAINT "UQ_96b2b021930b74e23dc93378c1f" UNIQUE ("slug"), CONSTRAINT "UQ_c651cce1639f531c1a268822188" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_c4aa4c2c58a83174a8c20feceb8" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "astrology_aspect_fraction_positive" CHECK ("fraction_numerator" > 0 AND "fraction_denominator" > 0), CONSTRAINT "astrology_aspect_angle_range" CHECK ("angle" >= 0 AND "angle" < 360), CONSTRAINT "PK_5ee019344e2488b845351efd939" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_aspects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_aspects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_aspects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_aspects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_aspects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_aspects"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_aspects"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_aspects"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_aspects"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_aspects"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_aspects"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "astrology_aspects"."angle" IS 'The angle between the two points, in degrees'; COMMENT ON COLUMN "astrology_aspects"."fraction_denominator" IS 'The denominator of the aspect''s fraction of a circle'; COMMENT ON COLUMN "astrology_aspects"."fraction_numerator" IS 'The numerator of the aspect''s fraction of a circle'; COMMENT ON COLUMN "astrology_aspects"."aspect_class_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_aspects" IS 'An astrology aspect subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_asteroids" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_967e71ab11c2f2c4a86984ec399" UNIQUE ("name"), CONSTRAINT "UQ_bd5b05d2327592416b98627f8fc" UNIQUE ("slug"), CONSTRAINT "UQ_db65cb7995dd345c3482b858ef5" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_f487e4dbd808d5bdaf2f68b1500" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_0aac70ce33bfe12459b6bf1c27b" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_asteroids"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_asteroids"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_asteroids"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_asteroids"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_asteroids"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_asteroids"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_asteroids"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_asteroids"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_asteroids"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_asteroids"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_asteroids"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_asteroids" IS 'An astrology asteroid subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_houses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_c6d63eb0ffa9a7c54fb448751bb" UNIQUE ("name"), CONSTRAINT "UQ_5614ac75c71176a8f94c0c36b32" UNIQUE ("slug"), CONSTRAINT "UQ_e412ee170c43232a8ff4e3d2751" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_b932e1a96498f16cc4cc29833b4" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_1a559775e2c11d610712840a6fe" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_houses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_houses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_houses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_houses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_houses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_houses"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_houses"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_houses"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_houses"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_houses"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_houses"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_houses" IS 'An astrology house subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_nodes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_4631c31e51cd4ea397bb8580c1d" UNIQUE ("name"), CONSTRAINT "UQ_e4df23dde74f301c922287f88a8" UNIQUE ("slug"), CONSTRAINT "UQ_ae3a09544a7701da24d884b5572" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_f575b5236cc9530518eb65ff49a" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_f1df008a52c8571fadac392aae0" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_nodes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_nodes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_nodes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_nodes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_nodes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_nodes"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_nodes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_nodes"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_nodes"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_nodes"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_nodes"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_nodes" IS 'An astrology node subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_planets" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "metal_id" uuid, CONSTRAINT "UQ_f11aba2019ab202a72de259f642" UNIQUE ("name"), CONSTRAINT "UQ_9ac1b778c0ff2270e3418ffb107" UNIQUE ("slug"), CONSTRAINT "UQ_8accc62b2f59f821200c1c9eef9" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_d79830e547f8a887715bc5d8b51" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_cf5e4bd0270c6052b7404b459df" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_planets"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_planets"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_planets"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_planets"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_planets"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_planets"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_planets"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_planets"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_planets"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_planets"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_planets"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "astrology_planets"."metal_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_planets" IS 'An astrology planet subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_signs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "detriment_planet_id" uuid, "domicile_planet_id" uuid, "element_id" uuid, "exaltation_planet_id" uuid, "fall_planet_id" uuid, "modality_id" uuid, "polarity_id" uuid, CONSTRAINT "UQ_8e5505a653591501cda65f0f7f3" UNIQUE ("name"), CONSTRAINT "UQ_91c1fc3e8ed21163bfcf74cbecb" UNIQUE ("slug"), CONSTRAINT "UQ_f9615eced6a254fce6939df0059" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_c50a311a59b10ce0b446198cea0" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_42e47b3a6377c2551512c0fdc48" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_signs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_signs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_signs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_signs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_signs"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_signs"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_signs"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_signs"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_signs"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_signs"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "astrology_signs"."detriment_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."domicile_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."exaltation_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."fall_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_signs" IS 'An astrology sign subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "modalities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "chemical" character varying(32) NOT NULL, CONSTRAINT "UQ_e6de06e62c9e55b41a875f9d4fa" UNIQUE ("name"), CONSTRAINT "UQ_405fa5ed54fdfcd5a11f36cc51c" UNIQUE ("slug"), CONSTRAINT "UQ_9979147a8e7258353fa5b64694f" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_96c4bd2f86999ac28d58e207bc0" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_4135bf3c2e5bb971c20b08bbef1" PRIMARY KEY ("id")); COMMENT ON COLUMN "modalities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "modalities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "modalities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "modalities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "modalities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "modalities"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "modalities"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "modalities"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "modalities"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "modalities"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "modalities"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "modalities"."chemical" IS 'The alchemical element of the modality (e.g. ''Sulfur'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "modalities" IS 'A modality subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "polarities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_08e3e1e987e2bec09965cf0a0c9" UNIQUE ("name"), CONSTRAINT "UQ_4e9f010747c8744bfa3ceea8caa" UNIQUE ("slug"), CONSTRAINT "UQ_18e908a17de67102e92bba47c77" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_b5f0e6d9b71633f6965ab3d6aa0" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_b6fa029c6c73fff6a120b50c48a" PRIMARY KEY ("id")); COMMENT ON COLUMN "polarities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "polarities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "polarities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "polarities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "polarities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "polarities"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "polarities"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "polarities"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "polarities"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "polarities"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "polarities"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "polarities" IS 'A polarity subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "weekdays" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "planet_id" uuid NOT NULL, CONSTRAINT "UQ_cfe3746e1af8d13ef12bb522b0f" UNIQUE ("name"), CONSTRAINT "UQ_428fb169541f120a8094a7e954b" UNIQUE ("slug"), CONSTRAINT "UQ_3cdd6c149b0e59f928256d8b73a" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_f47ce473eaa08a640a672eb1410" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_ff746550a4920cf6773b53177e4" PRIMARY KEY ("id")); COMMENT ON COLUMN "weekdays"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "weekdays"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "weekdays"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "weekdays"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "weekdays"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "weekdays"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "weekdays"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "weekdays"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "weekdays"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "weekdays"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "weekdays"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "weekdays"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "weekdays" IS 'A weekday subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "body_regions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "UQ_ff72b2baabe2d63816676c72dbe" UNIQUE ("name"), CONSTRAINT "UQ_fe0a51e46e2fe7c6c817a4977f7" UNIQUE ("slug"), CONSTRAINT "UQ_f9fa5cf67a96b70bb7e8eada609" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_c764e99b7800ba92b42ab2df811" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "body_region_sign" UNIQUE ("sign_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_1619263684e2d3a6f7036757b51" PRIMARY KEY ("id")); COMMENT ON COLUMN "body_regions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "body_regions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "body_regions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "body_regions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "body_regions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "body_regions"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "body_regions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "body_regions"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "body_regions"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "body_regions"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "body_regions"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "body_regions"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "body_regions" IS 'A body region subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_decks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, CONSTRAINT "UQ_bcfe2d84b4ccb60327cf8ddd5e6" UNIQUE ("name"), CONSTRAINT "UQ_a6795eb6bbae4de842132440569" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_7e412973b86944dab43f4686eb1" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_decks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_decks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_decks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_decks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_decks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_decks"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "card_decks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_decks"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_decks"."latin_name" IS 'The Latin name of the deck (e.g. ''Tarocus'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_decks" IS 'A deck of cards'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_ranks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "numeral" character varying(8) NOT NULL, "sefirah_id" uuid NOT NULL, CONSTRAINT "UQ_7c917e0a1c7991c2a898397d43a" UNIQUE ("name"), CONSTRAINT "UQ_b17d63b26d0050c76138854064e" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_0a18ce5111305db7e91005b037c" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_ranks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_ranks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_ranks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_ranks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_ranks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_ranks"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "card_ranks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_ranks"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_ranks"."latin_name" IS 'The Latin name of the rank (e.g. ''Duo'')'; COMMENT ON COLUMN "card_ranks"."numeral" IS 'The Roman numeral of the rank (e.g. ''XI'')'; COMMENT ON COLUMN "card_ranks"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_ranks" IS 'A card rank, with its Latin name, numeral and Sefirah'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "element_id" uuid, CONSTRAINT "UQ_2dd9a586297ef2b9626dbdd1373" UNIQUE ("name"), CONSTRAINT "UQ_e782f3936f03eb3905d5f80442d" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_8d949305b709ccf2cba04efcb40" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_suits"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_suits"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Eques'')'; COMMENT ON COLUMN "card_suits"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_suits" IS 'A tarot suit or the major arcana, with its element'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_decans" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_48bf5318b85c233b2e656098d13" UNIQUE ("name"), CONSTRAINT "UQ_78b55a44a308eaeb7c3297368b5" UNIQUE ("slug"), CONSTRAINT "UQ_51e6ff8fe327fe3cf2ee19cfadc" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_db98306b91a317706737e0f15a4" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_66f415eac6d78e19a79256ce10e" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_decans"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_decans"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_decans"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_decans"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_decans"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_decans"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_decans"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_decans"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_decans"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_decans"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_decans"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_decans" IS 'An astrology decan subject: the first, second or third ten degrees of a sign'`,
    );
    await queryRunner.query(
      `CREATE TABLE "lenormand_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "latin_name" character varying(64) NOT NULL, "asteroid_id" uuid, "card_rank_id" uuid NOT NULL, "chakra_id" uuid NOT NULL, "deck_id" uuid NOT NULL, "element_id" uuid NOT NULL, "modality_id" uuid NOT NULL, "planet_id" uuid, "playing_card_suit_id" uuid NOT NULL, "polarity_id" uuid NOT NULL, "sefirah_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "UQ_ae842a3fad24ada39e9310274d9" UNIQUE ("name"), CONSTRAINT "UQ_a18acd9c04b7075a2984188593d" UNIQUE ("slug"), CONSTRAINT "UQ_248d6cb7589874202b5c37497a0" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_fe60111bbdbe6b6226245886ba9" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "lenormand_card_planet_or_asteroid" CHECK ("planet_id" IS NULL OR "asteroid_id" IS NULL), CONSTRAINT "PK_ff98fcc7d54a296a6a673db8454" PRIMARY KEY ("id")); COMMENT ON COLUMN "lenormand_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "lenormand_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "lenormand_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "lenormand_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "lenormand_cards"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "lenormand_cards"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "lenormand_cards"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "lenormand_cards"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "lenormand_cards"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "lenormand_cards"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "lenormand_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Eques'')'; COMMENT ON COLUMN "lenormand_cards"."asteroid_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."card_rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."playing_card_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "lenormand_cards" IS 'A Lenormand card subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "playing_card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "tarot_suit_id" uuid NOT NULL, CONSTRAINT "UQ_13ea97be7905ad3398f4edbbc09" UNIQUE ("name"), CONSTRAINT "UQ_18c88e016dd5f89dfbb4b79b551" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_73ee30c4b79370d04c37a50abfd" PRIMARY KEY ("id")); COMMENT ON COLUMN "playing_card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "playing_card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "playing_card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "playing_card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "playing_card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "playing_card_suits"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "playing_card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "playing_card_suits"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "playing_card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Corda'')'; COMMENT ON COLUMN "playing_card_suits"."tarot_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "playing_card_suits" IS 'A playing-card suit and the tarot suit it maps to'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_sign_decans" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "astrology_decan_id" uuid NOT NULL, "planet_id" uuid NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "UQ_5c5500c9947b922965511f76453" UNIQUE ("name"), CONSTRAINT "UQ_2ca91a90c45deb12c1f5be5b8e0" UNIQUE ("slug"), CONSTRAINT "UQ_df49bb5fb88fd43e2ec16cb6a98" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_e26453e7077ca9b87c45465755a" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "astrology_sign_decan_sign_astrology_decan" UNIQUE ("sign_id", "astrology_decan_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_6bbd64416599029ae6b4498303b" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_sign_decans"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_sign_decans"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_sign_decans"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_sign_decans"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_sign_decans"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_sign_decans"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "astrology_sign_decans"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "astrology_sign_decans"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "astrology_sign_decans"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "astrology_sign_decans"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "astrology_sign_decans"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "astrology_sign_decans"."astrology_decan_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_sign_decans"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_sign_decans"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_sign_decans" IS 'An astrology sign decan subject: a third of a zodiac sign and the planet that rules it'`,
    );
    await queryRunner.query(
      `CREATE TABLE "tarot_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "latin_name" character varying(64) NOT NULL, "card_rank_id" uuid, "chakra_id" uuid NOT NULL, "deck_id" uuid NOT NULL, "element_id" uuid NOT NULL, "hebrew_letter_id" uuid, "modality_id" uuid NOT NULL, "planet_id" uuid, "polarity_id" uuid NOT NULL, "sign_id" uuid, "astrology_sign_decan_id" uuid, "suit_id" uuid NOT NULL, CONSTRAINT "UQ_f13107d93274c4ca5f61000f514" UNIQUE ("name"), CONSTRAINT "UQ_eae0e539c6f6596085957463e8d" UNIQUE ("slug"), CONSTRAINT "UQ_6752941822aeb546f176a39e816" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_410f49cafd724ec12e9839c1724" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "tarot_card_suit_card_rank" UNIQUE ("suit_id", "card_rank_id"), CONSTRAINT "tarot_card_astrology_sign_decan" UNIQUE ("astrology_sign_decan_id"), CONSTRAINT "tarot_card_hebrew_letter" UNIQUE ("hebrew_letter_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "tarot_card_shape" CHECK (("card_rank_id" IS NULL AND "hebrew_letter_id" IS NOT NULL AND "astrology_sign_decan_id" IS NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "astrology_sign_decan_id" IS NOT NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "astrology_sign_decan_id" IS NULL AND "sign_id" IS NOT NULL AND "planet_id" IS NOT NULL)), CONSTRAINT "PK_bc9998a7fa35b9926394a56beb2" PRIMARY KEY ("id")); COMMENT ON COLUMN "tarot_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "tarot_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "tarot_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "tarot_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "tarot_cards"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "tarot_cards"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "tarot_cards"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "tarot_cards"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "tarot_cards"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "tarot_cards"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "tarot_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Magus'')'; COMMENT ON COLUMN "tarot_cards"."card_rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."hebrew_letter_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."astrology_sign_decan_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "tarot_cards" IS 'A tarot card subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "angelic_choirs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "latin_name" character varying(64) NOT NULL, "angelic_choir_sphere_id" uuid NOT NULL, CONSTRAINT "UQ_d4fd4c6caeda1c3725f7c136e75" UNIQUE ("name"), CONSTRAINT "UQ_426b68d42e6e3c506278ecb9f94" UNIQUE ("slug"), CONSTRAINT "UQ_3362c5a616e81c7a138cae8d2c5" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_8b8750c42fc9b0b5d0f5a2ce1a6" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_c180538752a8d097255bc8a2a96" PRIMARY KEY ("id")); COMMENT ON COLUMN "angelic_choirs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choirs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "angelic_choirs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "angelic_choirs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "angelic_choirs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "angelic_choirs"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "angelic_choirs"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "angelic_choirs"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "angelic_choirs"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "angelic_choirs"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "angelic_choirs"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "angelic_choirs"."latin_name" IS 'The Latin name of the choir (e.g. ''Seraphini'')'; COMMENT ON COLUMN "angelic_choirs"."angelic_choir_sphere_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "angelic_choirs" IS 'An angelic choir subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "angelic_choir_spheres" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_6743397561b3c18f0bc5733834e" UNIQUE ("name"), CONSTRAINT "UQ_d0851093afb1127425783663f30" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_483e779995046b1934970886316" PRIMARY KEY ("id")); COMMENT ON COLUMN "angelic_choir_spheres"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choir_spheres"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "angelic_choir_spheres"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "angelic_choir_spheres"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "angelic_choir_spheres"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "angelic_choir_spheres"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "angelic_choir_spheres"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "angelic_choir_spheres"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "angelic_choir_spheres"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "angelic_choir_spheres"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "angelic_choir_spheres" IS 'An angelic choir sphere'`,
    );
    await queryRunner.query(
      `CREATE TABLE "sins" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "latin_name" character varying(64) NOT NULL, "virtue_id" uuid NOT NULL, CONSTRAINT "UQ_d69704f6f9f22a24ae6b1458c1a" UNIQUE ("name"), CONSTRAINT "UQ_cb8b0370e5eaa591c3643fff3b3" UNIQUE ("slug"), CONSTRAINT "UQ_4deb0d03b88f756abbabc36ac07" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_7f255e176321d6c6a4f666e94a0" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "sin_virtue" UNIQUE ("virtue_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_7d0f6afedb0ff4610700b73447e" PRIMARY KEY ("id")); COMMENT ON COLUMN "sins"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sins"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "sins"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "sins"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "sins"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "sins"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "sins"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "sins"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "sins"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "sins"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "sins"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "sins"."latin_name" IS 'The Latin name of the sin (e.g. ''Superbia'')'; COMMENT ON COLUMN "sins"."virtue_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "sins" IS 'A sin subject'`);
    await queryRunner.query(
      `CREATE TABLE "virtues" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "latin_name" character varying(64) NOT NULL, CONSTRAINT "UQ_7cb7365ee08315fe7c40906972b" UNIQUE ("name"), CONSTRAINT "UQ_bd8fc0d7c6bbe96da19af438914" UNIQUE ("slug"), CONSTRAINT "UQ_54d898c255b5f2a847aa10ae661" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_3ee56d280419ea9b6cb9baf3525" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_3b3e0a9b9072489dcb1490b28a8" PRIMARY KEY ("id")); COMMENT ON COLUMN "virtues"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "virtues"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "virtues"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "virtues"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "virtues"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "virtues"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "virtues"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "virtues"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "virtues"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "virtues"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "virtues"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "virtues"."latin_name" IS 'The Latin name of the virtue (e.g. ''Humilitas'')'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "virtues" IS 'A virtue subject'`);
    await queryRunner.query(
      `CREATE TABLE "colors" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_cf12321fa0b7b9539e89c7dfeb7" UNIQUE ("name"), CONSTRAINT "UQ_ba32257c064779ed6afad3f9946" UNIQUE ("slug"), CONSTRAINT "UQ_5b10624955f30c334b695d5778d" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_448abdaa050ecb59e83168291cd" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_3a62edc12d29307872ab1777ced" PRIMARY KEY ("id")); COMMENT ON COLUMN "colors"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "colors"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "colors"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "colors"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "colors"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "colors"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "colors"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "colors"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "colors"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "colors"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "colors"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "colors" IS 'A color subject'`);
    await queryRunner.query(
      `CREATE TABLE "directions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_a6080721aab2adea433a8b8fde4" UNIQUE ("name"), CONSTRAINT "UQ_97eb0383ef2bf27cbb7835e77ca" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_f619ca47644a835bd091e8b9814" PRIMARY KEY ("id")); COMMENT ON COLUMN "directions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "directions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "directions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "directions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "directions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "directions"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "directions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "directions"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "directions"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "directions"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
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
      `CREATE TABLE "element_operators" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_33c9f50056106a8aed107ac7e80" UNIQUE ("name"), CONSTRAINT "UQ_37999eacac4eb5f504e4b4d46cb" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_e0a38c11bb4e992bbb1845d0e19" PRIMARY KEY ("id")); COMMENT ON COLUMN "element_operators"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_operators"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "element_operators"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "element_operators"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "element_operators"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "element_operators"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "element_operators"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "element_operators"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "element_operators" IS 'An element operator'`,
    );
    await queryRunner.query(
      `CREATE TABLE "elements" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "direction_id" uuid, "operator_id" uuid, "season_id" uuid, "time_of_day_id" uuid, "world_id" uuid, CONSTRAINT "UQ_44c84b55522c09e2b0937fdc424" UNIQUE ("name"), CONSTRAINT "UQ_dfc01936f5387f42236fbf8e1e1" UNIQUE ("slug"), CONSTRAINT "UQ_cabf43fb5ca57502a5d19f2e9a1" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_216d1be834c08b6ea3841c1490f" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_8ddc95518584d13bd838fe99a77" PRIMARY KEY ("id")); COMMENT ON COLUMN "elements"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "elements"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "elements"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "elements"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "elements"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "elements"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "elements"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "elements"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "elements"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "elements"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "elements"."direction_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."operator_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."season_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."time_of_day_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "elements"."world_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "elements" IS 'An element subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "gemstones" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "month" bigint NOT NULL, "color_id" uuid NOT NULL, CONSTRAINT "UQ_cbeacbf748b46e0cf2d694f5cb5" UNIQUE ("name"), CONSTRAINT "UQ_e30a456da1888dbdd4032ac2dc4" UNIQUE ("slug"), CONSTRAINT "UQ_a2344eeb7d7fce0c87a87980584" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_25581ffcd8f541042c745b0a39b" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "gemstone_month_range" CHECK ("month" BETWEEN 1 AND 12), CONSTRAINT "PK_e8d823dfbb540f45034a543fff6" PRIMARY KEY ("id")); COMMENT ON COLUMN "gemstones"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "gemstones"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "gemstones"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "gemstones"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "gemstones"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "gemstones"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "gemstones"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "gemstones"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "gemstones"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "gemstones"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "gemstones"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "gemstones"."month" IS 'The birth month, 1 (January) to 12 (December)'; COMMENT ON COLUMN "gemstones"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "gemstones" IS 'A gemstone subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "kabbalah_worlds" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_b6cd8f84895aa352b73234eb1f3" UNIQUE ("name"), CONSTRAINT "UQ_367dbdc7a3c710a802701c4d44e" UNIQUE ("slug"), CONSTRAINT "UQ_88d9936f62b5637fa8838b97c50" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_d6e598fb43ea59801e6ea2d6ba1" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_3e01d226fc2c936bb4bf1d69250" PRIMARY KEY ("id")); COMMENT ON COLUMN "kabbalah_worlds"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "kabbalah_worlds"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "kabbalah_worlds"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "kabbalah_worlds"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "kabbalah_worlds"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "kabbalah_worlds"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "kabbalah_worlds"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "kabbalah_worlds"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "kabbalah_worlds"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "kabbalah_worlds"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "kabbalah_worlds"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "kabbalah_worlds" IS 'A Kabbalah world subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "metals" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_74d8744c53ed1f25227cd25ea3f" UNIQUE ("name"), CONSTRAINT "UQ_e6f8eaf04ab16d92979e9a28727" UNIQUE ("slug"), CONSTRAINT "UQ_1e811d30782807439a7330e31cd" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_1ed1fac38edd20eb897779d876e" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_5f7546a77e580819aeaab9ea2a8" PRIMARY KEY ("id")); COMMENT ON COLUMN "metals"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "metals"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "metals"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "metals"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "metals"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "metals"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "metals"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "metals"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "metals"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "metals"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "metals"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "metals" IS 'A metal subject'`);
    await queryRunner.query(
      `CREATE TABLE "numbers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_4aa28013b549f4a6e63ffc66a25" UNIQUE ("name"), CONSTRAINT "UQ_9b819bede2745c677f8df800e95" UNIQUE ("slug"), CONSTRAINT "UQ_5c8c89742ab6c440460caaaed6a" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_dc2ab2175e8f1a508e2b355625b" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_9d74c17d679ae3b50f5251ef762" PRIMARY KEY ("id")); COMMENT ON COLUMN "numbers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "numbers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "numbers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "numbers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "numbers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "numbers"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "numbers"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "numbers"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "numbers"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "numbers"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "numbers"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "numbers" IS 'A number subject'`);
    await queryRunner.query(
      `CREATE TABLE "seasons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_72fcc25659fefafe9afc816844a" UNIQUE ("name"), CONSTRAINT "UQ_af1192bab80276588ff3f278a89" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_cb8ed53b5fe109dcd4a4449ec9d" PRIMARY KEY ("id")); COMMENT ON COLUMN "seasons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "seasons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "seasons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "seasons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "seasons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "seasons"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "seasons"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "seasons"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "seasons"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "seasons"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "seasons" IS 'A season or festival season'`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_of_days" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_a6c39d510030e08ced5bb8c4fa8" UNIQUE ("name"), CONSTRAINT "UQ_1a1bb442f6ef6ca71fc0bdfb788" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_bd2c3064cb4092785707c419b50" PRIMARY KEY ("id")); COMMENT ON COLUMN "time_of_days"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "time_of_days"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "time_of_days"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "time_of_days"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "time_of_days"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "time_of_days"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "time_of_days"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "time_of_days"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "time_of_days" IS 'A time of day'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_phalanxes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "position" bigint NOT NULL, "finger_id" uuid NOT NULL, "planet_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "UQ_217adaa876f3dc6904da15baab4" UNIQUE ("name"), CONSTRAINT "UQ_f5d775c46c393e61bfea032e6f3" UNIQUE ("slug"), CONSTRAINT "UQ_c40a608f02919f6c8f1eaffd2c2" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_bf0a287ce49692039f57e8fa632" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "hand_phalanx_finger_position" UNIQUE ("finger_id", "position"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "hand_phalanx_position_range" CHECK ("position" BETWEEN 1 AND 3), CONSTRAINT "PK_02bdd3dc4a204b20cb8f2626558" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_phalanxes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_phalanxes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_phalanxes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_phalanxes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_phalanxes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_phalanxes"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hand_phalanxes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hand_phalanxes"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "hand_phalanxes"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "hand_phalanxes"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "hand_phalanxes"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "hand_phalanxes"."position" IS 'Which phalanx of the finger this is, counted from the tip: 1 (nail), 2, 3 (base)'; COMMENT ON COLUMN "hand_phalanxes"."finger_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_phalanxes"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_phalanxes"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_phalanxes" IS 'A hand phalanx subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_regions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "finger_id" uuid, "planet_id" uuid, CONSTRAINT "UQ_d0127ddb4fa64ca911a7e4f3480" UNIQUE ("name"), CONSTRAINT "UQ_8c12b083abb5f96928dc5bae66d" UNIQUE ("slug"), CONSTRAINT "UQ_69fd27df704dcf88e4236f75128" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_3b122d515830b40c19db759832b" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "hand_region_planet" UNIQUE ("planet_id"), CONSTRAINT "hand_region_finger" UNIQUE ("finger_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_2c44b71b62894f2b96f5aeb18d5" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_regions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_regions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_regions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_regions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_regions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_regions"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hand_regions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hand_regions"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "hand_regions"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "hand_regions"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "hand_regions"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "hand_regions"."finger_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_regions"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_regions" IS 'A hand region subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "palm_lines" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, CONSTRAINT "UQ_2be7faf8951976326bf5033e1fa" UNIQUE ("name"), CONSTRAINT "UQ_afebd4bbde43dc57e0c52af1295" UNIQUE ("slug"), CONSTRAINT "UQ_24f6d33bd67d84394bcee87cd80" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_1a314bfeffe4ef61aa593a2af18" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_c4449d4dd111244eecaf214d15f" PRIMARY KEY ("id")); COMMENT ON COLUMN "palm_lines"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "palm_lines"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "palm_lines"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "palm_lines"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "palm_lines"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "palm_lines"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "palm_lines"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "palm_lines"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "palm_lines"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "palm_lines"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "palm_lines"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "palm_lines" IS 'A palm line subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "guidonian_hand_positions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "note_name" character varying(32) NOT NULL, "position" bigint NOT NULL, "alternate_pitch_id" uuid, "hand_phalanx_id" uuid NOT NULL, "pitch_id" uuid NOT NULL, CONSTRAINT "UQ_6dba14e72583c67f3f4f8d70165" UNIQUE ("name"), CONSTRAINT "UQ_a59493b213910e514c3afa93bda" UNIQUE ("slug"), CONSTRAINT "UQ_b1f6f39b798d8f1c12c8877334e" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_0225923704d24889efe19b30a95" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_939f2cddd7bb12f7a81f0c8933d" UNIQUE ("position"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "guidonian_hand_position_alternate_differs" CHECK ("alternate_pitch_id" IS NULL OR "alternate_pitch_id" <> "pitch_id"), CONSTRAINT "guidonian_hand_position_range" CHECK ("position" BETWEEN 1 AND 20), CONSTRAINT "PK_d2880cb22b6a3d2ec955cfb2f0a" PRIMARY KEY ("id")); COMMENT ON COLUMN "guidonian_hand_positions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_positions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "guidonian_hand_positions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "guidonian_hand_positions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "guidonian_hand_positions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "guidonian_hand_positions"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "guidonian_hand_positions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "guidonian_hand_positions"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "guidonian_hand_positions"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "guidonian_hand_positions"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "guidonian_hand_positions"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "guidonian_hand_positions"."note_name" IS 'The medieval name, letter case marking the register (e.g. ''a la mi re'')'; COMMENT ON COLUMN "guidonian_hand_positions"."position" IS 'The traditional order from Gamma ut, 1 to 20'; COMMENT ON COLUMN "guidonian_hand_positions"."alternate_pitch_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_positions"."hand_phalanx_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_positions"."pitch_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "guidonian_hand_positions" IS 'A Guidonian hand position subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hexachords" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "starting_letter" character varying(1) NOT NULL, "traditional_name" character varying(16) NOT NULL, CONSTRAINT "UQ_5b8de9d4aabfed3ea01762d6634" UNIQUE ("name"), CONSTRAINT "UQ_046ea0d34bbd746bf7b46993568" UNIQUE ("slug"), CONSTRAINT "UQ_1c7fd657a5fd253c07b8d2f2dfd" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_2874825eb70bf470e42f0550a39" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "hexachord_starting_letter" CHECK ("starting_letter" IN ('C', 'F', 'G')), CONSTRAINT "PK_546f450cdcbeb307f8b141497ac" PRIMARY KEY ("id")); COMMENT ON COLUMN "hexachords"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hexachords"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hexachords"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hexachords"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hexachords"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hexachords"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hexachords"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hexachords"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "hexachords"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "hexachords"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "hexachords"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "hexachords"."starting_letter" IS 'The letter the hexachord starts on: C, F or G'; COMMENT ON COLUMN "hexachords"."traditional_name" IS 'The traditional Latin name (naturale, molle or durum)'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hexachords" IS 'A hexachord subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "pitches" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "flat_name" character varying(8) NOT NULL, "frequency_hertz" numeric(10,4) NOT NULL, "letter" character varying(1) NOT NULL, "midi_note_number" bigint NOT NULL, "octave" bigint NOT NULL, "pitch_class" bigint NOT NULL, "sharp_name" character varying(8) NOT NULL, CONSTRAINT "UQ_1a8c0305f0a3c92d184b5d399da" UNIQUE ("name"), CONSTRAINT "UQ_ad699ebc17fc4e9814ba15e66b7" UNIQUE ("slug"), CONSTRAINT "UQ_337d473425ba8638b54a13b63b0" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_7aa0c958214628cc6322880891f" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_8cf5b50a03997ab8751d3087764" UNIQUE ("midi_note_number"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "pitch_midi_note_number_consistent" CHECK ("midi_note_number" = 12 * ("octave" + 1) + "pitch_class"), CONSTRAINT "pitch_letter_natural" CHECK ("letter" IN ('A', 'B', 'C', 'D', 'E', 'F', 'G')), CONSTRAINT "pitch_octave_range" CHECK ("octave" BETWEEN -1 AND 9), CONSTRAINT "pitch_pitch_class_range" CHECK ("pitch_class" BETWEEN 0 AND 11), CONSTRAINT "pitch_midi_note_number_range" CHECK ("midi_note_number" BETWEEN 21 AND 108), CONSTRAINT "PK_c0ab1fa10a5750d17b935c60854" PRIMARY KEY ("id")); COMMENT ON COLUMN "pitches"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "pitches"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "pitches"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "pitches"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "pitches"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "pitches"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "pitches"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "pitches"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "pitches"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "pitches"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "pitches"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "pitches"."flat_name" IS 'The flat spelling with its octave (e.g. ''D♭4''); the sharp one for a natural'; COMMENT ON COLUMN "pitches"."frequency_hertz" IS 'The 12-tone equal temperament frequency in hertz, A4 = 440, to four decimals'; COMMENT ON COLUMN "pitches"."letter" IS 'The letter of the natural, or of the natural below a sharp (e.g. ''C'')'; COMMENT ON COLUMN "pitches"."midi_note_number" IS 'The MIDI note number, 21 (A0) to 108 (C8)'; COMMENT ON COLUMN "pitches"."octave" IS 'The octave in scientific pitch notation, where C4 is middle C'; COMMENT ON COLUMN "pitches"."pitch_class" IS 'The pitch class, 0 (C) to 11 (B), the same in every octave'; COMMENT ON COLUMN "pitches"."sharp_name" IS 'The sharp spelling with its octave (e.g. ''C♯4''); the natural one for a natural'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "pitches" IS 'A pitch subject, one piano key'`,
    );
    await queryRunner.query(
      `CREATE TABLE "chakras" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "petals" bigint NOT NULL, "syllable" character varying(16), "color_id" uuid NOT NULL, "element_id" uuid NOT NULL, "solfeggio_id" uuid NOT NULL, CONSTRAINT "UQ_d34844f7ec2b876b4ff62f30188" UNIQUE ("name"), CONSTRAINT "UQ_e6f8e13beac5f9528810ca9a6c2" UNIQUE ("slug"), CONSTRAINT "UQ_8689c14174b1b800b91e9c39c22" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_daf05367ec7c5b77c472fa6b0c7" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "chakra_petals_positive" CHECK ("petals" > 0), CONSTRAINT "PK_b54f803c4fd1a838b87e51ff244" PRIMARY KEY ("id")); COMMENT ON COLUMN "chakras"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "chakras"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "chakras"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "chakras"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "chakras"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "chakras"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "chakras"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "chakras"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "chakras"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "chakras"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "chakras"."petals" IS 'The number of petals of the chakra''s lotus'; COMMENT ON COLUMN "chakras"."syllable" IS 'The seed syllable (bija), null for the Crown, which has none'; COMMENT ON COLUMN "chakras"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."solfeggio_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "chakras" IS 'A chakra subject'`);
    await queryRunner.query(
      `CREATE TABLE "hebrew_letters" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "governs" character varying(16) NOT NULL, "path_number" bigint NOT NULL, "element_id" uuid, "first_sefirah_id" uuid NOT NULL, "class_id" uuid NOT NULL, "planet_id" uuid, "second_sefirah_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "UQ_ed19172060012bff59d933c0841" UNIQUE ("name"), CONSTRAINT "UQ_70c4442d0a0ef9c40bba97ba653" UNIQUE ("slug"), CONSTRAINT "UQ_6848a9efe2032c2426c93ec6116" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_81cd032b70e5da92dc72c7a1cae" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_2d1f7eac09d011c22ef9f29515f" UNIQUE ("path_number"), CONSTRAINT "hebrew_letter_path_ends" UNIQUE ("first_sefirah_id", "second_sefirah_id"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "hebrew_letter_path_ends_differ" CHECK ("first_sefirah_id" <> "second_sefirah_id"), CONSTRAINT "hebrew_letter_path_number_range" CHECK ("path_number" BETWEEN 11 AND 32), CONSTRAINT "hebrew_letter_governed_link" CHECK (("governs" = 'element' AND "element_id" IS NOT NULL AND "planet_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'planet' AND "planet_id" IS NOT NULL AND "element_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'sign' AND "sign_id" IS NOT NULL AND "element_id" IS NULL AND "planet_id" IS NULL)), CONSTRAINT "PK_3a0815b3fe64ba9b36dea2794b3" PRIMARY KEY ("id")); COMMENT ON COLUMN "hebrew_letters"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hebrew_letters"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hebrew_letters"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hebrew_letters"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hebrew_letters"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hebrew_letters"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letters"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letters"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "hebrew_letters"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "hebrew_letters"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "hebrew_letters"."governs" IS 'What the letter governs, copied from its class by the composite key'; COMMENT ON COLUMN "hebrew_letters"."path_number" IS 'The number of the letter''s path on the Tree of Life, 11 to 32'; COMMENT ON COLUMN "hebrew_letters"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."first_sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."class_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."second_sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hebrew_letters" IS 'A Hebrew letter subject, one path of the Tree'`,
    );
    await queryRunner.query(
      `CREATE TABLE "runes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "letter" character varying(8) NOT NULL, "aett_id" uuid NOT NULL, CONSTRAINT "UQ_958fe4b6bddd52daedb85eb1d98" UNIQUE ("name"), CONSTRAINT "UQ_c269523597514305af314ea2646" UNIQUE ("slug"), CONSTRAINT "UQ_5892a3ce2b2d694eafe7cdfb6fe" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_9b47fdb44d32984d6d3c3404b59" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_fe63e14803e457fb720373abfa8" PRIMARY KEY ("id")); COMMENT ON COLUMN "runes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "runes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "runes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "runes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "runes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "runes"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "runes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "runes"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "runes"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "runes"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "runes"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "runes"."letter" IS 'The Latin transliteration of the rune (e.g. ''Th'')'; COMMENT ON COLUMN "runes"."aett_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(`COMMENT ON TABLE "runes" IS 'A rune subject'`);
    await queryRunner.query(
      `CREATE TABLE "sefirahs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "hebrew_name" character varying(16) NOT NULL, "latin_name" character varying(32) NOT NULL, "chakra_id" uuid NOT NULL, "color_id" uuid NOT NULL, "world_id" uuid NOT NULL, CONSTRAINT "UQ_27335aaa6d12d4f73d049d3a80a" UNIQUE ("name"), CONSTRAINT "UQ_5cb4f8857337777db1833651cc3" UNIQUE ("slug"), CONSTRAINT "UQ_e568348da409b8665792c043a9f" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_b0fb34164761be2639e664ec5d4" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_8cc4c18ac5d5e2fb000014e244d" PRIMARY KEY ("id")); COMMENT ON COLUMN "sefirahs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "sefirahs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "sefirahs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "sefirahs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "sefirahs"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "sefirahs"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "sefirahs"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "sefirahs"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "sefirahs"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "sefirahs"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "sefirahs"."hebrew_name" IS 'The Sefirah''s name in Hebrew letters'; COMMENT ON COLUMN "sefirahs"."latin_name" IS 'The Sefirah''s Latin name (e.g. ''Corona'')'; COMMENT ON COLUMN "sefirahs"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."world_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "sefirahs" IS 'A Sefirah subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "solfeggios" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32) NOT NULL, "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "interval_emoji" character varying(32) NOT NULL, "interval_name" character varying(32) NOT NULL, "mode_name" character varying(32) NOT NULL, "pitch" character varying(8) NOT NULL, "ratio_denominator" bigint NOT NULL, "ratio_numerator" bigint NOT NULL, "tonal_function" character varying(32) NOT NULL, CONSTRAINT "UQ_3cd6439f0c4ab0f08518491efc7" UNIQUE ("name"), CONSTRAINT "UQ_adbd2ebc4c0c27129b716d56850" UNIQUE ("slug"), CONSTRAINT "UQ_567b98a53da090061257d354960" UNIQUE ("emoji") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "UQ_0d3d8768a7346c39885d8f48f25" UNIQUE ("rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "solfeggio_ratio_positive" CHECK ("ratio_numerator" > 0 AND "ratio_denominator" > 0), CONSTRAINT "solfeggio_interval_emoji_characters" CHECK ("interval_emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_d9f0498305bbc9e15f5460b80bf" PRIMARY KEY ("id")); COMMENT ON COLUMN "solfeggios"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "solfeggios"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "solfeggios"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "solfeggios"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "solfeggios"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "solfeggios"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "solfeggios"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "solfeggios"."emoji" IS 'The subject''s emoji, with any variation selector kept'; COMMENT ON COLUMN "solfeggios"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "solfeggios"."rank" IS 'The subject''s rank among the subjects of its type'; COMMENT ON COLUMN "solfeggios"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "solfeggios"."interval_emoji" IS 'The emoji of the interval above the tonic'; COMMENT ON COLUMN "solfeggios"."interval_name" IS 'The interval above the tonic (e.g. ''Major 2nd'')'; COMMENT ON COLUMN "solfeggios"."mode_name" IS 'The mode that starts on this tone (e.g. ''Dorian'')'; COMMENT ON COLUMN "solfeggios"."pitch" IS 'The pitch class in the key of C (e.g. ''D'')'; COMMENT ON COLUMN "solfeggios"."ratio_denominator" IS 'The denominator of the frequency ratio to the tonic'; COMMENT ON COLUMN "solfeggios"."ratio_numerator" IS 'The numerator of the frequency ratio to the tonic'; COMMENT ON COLUMN "solfeggios"."tonal_function" IS 'The tone''s function in the scale (e.g. ''Dominant'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "solfeggios" IS 'A Solfeggio subject, which is a tone'`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."affirmation_subject_type" AS ENUM('angelic-choir', 'astrology-aspect', 'astrology-asteroid', 'astrology-house', 'astrology-node', 'astrology-planet', 'astrology-sign', 'body-region', 'chakra', 'color', 'astrology-decan', 'element', 'gemstone', 'guidonian-hand-position', 'hand-phalanx', 'hand-region', 'hebrew-letter', 'hexachord', 'kabbalah-world', 'lenormand-card', 'metal', 'modality', 'number', 'palm-line', 'pitch', 'polarity', 'rune', 'sefirah', 'astrology-sign-decan', 'sin', 'solfeggio', 'tarot-card', 'virtue', 'weekday')`,
    );
    await queryRunner.query(
      `CREATE TABLE "affirmations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "subject_id" uuid NOT NULL, "subject_type" "affirmancy"."affirmation_subject_type" NOT NULL, "text" text NOT NULL, "thread_id" uuid NOT NULL, "grammar_id" uuid NOT NULL, CONSTRAINT "affirmation_rank" UNIQUE ("thread_id", "grammar_id", "rank"), CONSTRAINT "affirmation_rank_positive" CHECK ("rank" >= 1), CONSTRAINT "PK_e4b0183f2f9c1e6d28aaa23a9a4" PRIMARY KEY ("id")); COMMENT ON COLUMN "affirmations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "affirmations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "affirmations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "affirmations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "affirmations"."rank" IS 'The rank among the grammar''s affirmations in the run, from 1'; COMMENT ON COLUMN "affirmations"."subject_id" IS 'The id of the subject, a row of the table its type names'; COMMENT ON COLUMN "affirmations"."subject_type" IS 'The type of the subject, which names its table (e.g. ''weekday'')'; COMMENT ON COLUMN "affirmations"."text" IS 'The affirmation, without its trailing period'; COMMENT ON COLUMN "affirmations"."thread_id" IS 'The LangGraph thread of the run that wrote it; not a foreign key'; COMMENT ON COLUMN "affirmations"."grammar_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2437627b38e7315170877257b8" ON "affirmations"  ("subject_type", "subject_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "affirmations" IS 'An affirmation that passed validation for a subject and a grammar'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammar_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "grammar_id" uuid NOT NULL, CONSTRAINT "PK_0dc122d4415ec4ec72bdf0eb0bf" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammar_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammar_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammar_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammar_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammar_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammar_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammar_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammar_examples"."grammar_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a7a3c4d9f5b40944b6a7cf90c2" ON "grammar_examples"  ("grammar_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammar_examples" IS 'A usage example of a grammar'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammars" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(16) NOT NULL, "name" character varying(128) NOT NULL, "note" text NOT NULL, "slug" character varying(128) NOT NULL, "aspect_id" uuid, "deixis_id" uuid, "form_id" uuid, "mood_id" uuid, "number_id" uuid, "person_id" uuid, "polarity_id" uuid, "tense_id" uuid, "voice_id" uuid, CONSTRAINT "UQ_9e02f95c9a0869bd39700ce3bbc" UNIQUE ("name"), CONSTRAINT "UQ_066e5156c573b168129189724d5" UNIQUE ("slug"), CONSTRAINT "UQ_02a7a418b81b4faa01ebe7f9815" UNIQUE NULLS NOT DISTINCT ("aspect_id", "deixis_id", "form_id", "mood_id", "number_id", "person_id", "polarity_id", "tense_id", "voice_id"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_40b2966a24907acbfd5b42d8663" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammars"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammars"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammars"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammars"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammars"."emoji" IS 'The emoji that prefixes the derived name'; COMMENT ON COLUMN "grammars"."name" IS 'The grammar''s Title Case display name, built from its values (e.g. ''First Person Singular Present Simple Active Indicative'')'; COMMENT ON COLUMN "grammars"."note" IS 'What this grammar asserts, in a sentence'; COMMENT ON COLUMN "grammars"."slug" IS 'The grammar''s identifier, lower kebab case, built from its name'; COMMENT ON COLUMN "grammars"."aspect_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."deixis_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."form_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."mood_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."number_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."person_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."tense_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammars"."voice_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammars" IS 'An affirmation grammar: one value, or none, on each axis'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_aspect_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "aspect_id" uuid NOT NULL, CONSTRAINT "PK_ed28d3321a70c43d3a07c4606b1" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_aspect_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_aspect_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_aspect_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_aspect_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_aspect_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_aspect_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_aspect_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_aspect_examples"."aspect_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_63c3f19cb6c2cebd3437e1f6a3" ON "grammatical_aspect_examples"  ("aspect_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspect_examples" IS 'A usage example of a grammatical aspect'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_aspects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_32408eb4146e49572e53c68a206" UNIQUE ("name"), CONSTRAINT "UQ_5eed445c6a2eeb4a0e27df09d61" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_84b79dacb8cfb7059f96bf6c454" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_aspects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_aspects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_aspects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_aspects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_aspects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_aspects"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_aspects"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_aspects"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspects" IS 'A grammatical aspect: how an action unfolds over time'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_deixis_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "deixis_id" uuid NOT NULL, CONSTRAINT "PK_d4d5276d358f7360c5ad5b7eb2b" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_deixis_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_deixis_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_deixis_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_deixis_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_deixis_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_deixis_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_deixis_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_deixis_examples"."deixis_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a8a19eda6d33d039cddc876ae9" ON "grammatical_deixis_examples"  ("deixis_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis_examples" IS 'A usage example of a grammatical deixis'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_deixis" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_af223974bcd54194a326d63ca02" UNIQUE ("name"), CONSTRAINT "UQ_7ad364637fc2cbb871c6eb98d86" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_5a00c963be420d692b37bba3a82" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_deixis"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_deixis"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_deixis"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_deixis"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_deixis"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_deixis"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_deixis"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_deixis"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis" IS 'A grammatical deixis: the distance the statement points across'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_form_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "form_id" uuid NOT NULL, CONSTRAINT "PK_eb7106892ede6f390ef4f0006f7" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_form_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_form_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_form_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_form_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_form_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_form_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_form_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_form_examples"."form_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_109ca95ef4454a109898a2a023" ON "grammatical_form_examples"  ("form_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_form_examples" IS 'A usage example of a grammatical form'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_forms" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_7c823caf4c45404f4cab138b8b8" UNIQUE ("name"), CONSTRAINT "UQ_688e3f3f8623efd945c6fefcb06" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_e60cce7b0678f4d81883531012f" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_forms"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_forms"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_forms"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_forms"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_forms"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_forms"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_forms"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_forms"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_forms" IS 'A grammatical form: the verb form the sentence is built on'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_mood_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "mood_id" uuid NOT NULL, CONSTRAINT "PK_9fb8bade082562874aed1e51a43" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_mood_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_mood_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_mood_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_mood_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_mood_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_mood_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_mood_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_mood_examples"."mood_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5667c3e3ee18ee00401532d3f7" ON "grammatical_mood_examples"  ("mood_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_mood_examples" IS 'A usage example of a grammatical mood'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_moods" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_0711b72be251425671a8e759127" UNIQUE ("name"), CONSTRAINT "UQ_f13c5fb10de0ab3474e9695324a" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_d63bce103321eab71125c01cf91" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_moods"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_moods"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_moods"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_moods"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_moods"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_moods"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_moods"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_moods"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_moods" IS 'A grammatical mood: the speaker''s attitude toward the proposition'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_number_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "number_id" uuid NOT NULL, CONSTRAINT "PK_7bedb678486bfb6f538c4e5c0a7" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_number_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_number_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_number_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_number_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_number_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_number_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_number_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_number_examples"."number_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_40a98778c182319ed55394ebc8" ON "grammatical_number_examples"  ("number_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_number_examples" IS 'A usage example of a grammatical number'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_numbers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_7402b60db7deadd305a00ba4b01" UNIQUE ("name"), CONSTRAINT "UQ_2a1c706774f0cb84c0501901c27" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_6530a8f940c42e1485d510eb69d" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_numbers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_numbers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_numbers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_numbers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_numbers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_numbers"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_numbers"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_numbers"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_numbers" IS 'A grammatical number: how many the subject is'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_person_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "person_id" uuid NOT NULL, CONSTRAINT "PK_642949a6b3f57724eb997ec00e5" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_person_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_person_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_person_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_person_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_person_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_person_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_person_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_person_examples"."person_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_74bc75e41ad9a5fe773027f162" ON "grammatical_person_examples"  ("person_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_person_examples" IS 'A usage example of a grammatical person'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_persons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_c46fc848fa9ff2e8dc7c51e120e" UNIQUE ("name"), CONSTRAINT "UQ_8520bd2dca36a9ab357038cf10e" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_9416e640b3d6ffed01450aaca70" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_persons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_persons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_persons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_persons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_persons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_persons"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_persons"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_persons"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_persons" IS 'A grammatical person: who the subject is'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_polarity_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "polarity_id" uuid NOT NULL, CONSTRAINT "PK_22bd6844264acb6141582cc067c" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_polarity_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_polarity_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_polarity_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_polarity_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_polarity_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_polarity_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_polarity_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_polarity_examples"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_fde0e0ad9befcae91ab49d77c8" ON "grammatical_polarity_examples"  ("polarity_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarity_examples" IS 'A usage example of a grammatical polarity'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_polarities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_d5d360a48fb269ba9fcf312462e" UNIQUE ("name"), CONSTRAINT "UQ_62723f3bb66e75569cf69e1c9b9" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_249169c8cce52bbdc9f98e2de93" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_polarities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_polarities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_polarities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_polarities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_polarities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_polarities"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_polarities"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_polarities"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarities" IS 'A grammatical polarity: whether the statement affirms or negates'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_tense_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "tense_id" uuid NOT NULL, CONSTRAINT "PK_26009132c1258ca74222a1abe1c" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_tense_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_tense_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_tense_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_tense_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_tense_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_tense_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_tense_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_tense_examples"."tense_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a46e8839e30e65b2b273399b1f" ON "grammatical_tense_examples"  ("tense_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tense_examples" IS 'A usage example of a grammatical tense'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_tenses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_54054cf34a0639e2a03079bca1d" UNIQUE ("name"), CONSTRAINT "UQ_3a08ce16c7601fde0e0c63c86cf" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_eee154f91b7781760d78d71f022" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_tenses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_tenses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_tenses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_tenses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_tenses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_tenses"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_tenses"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_tenses"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tenses" IS 'A grammatical tense: the time an action or state is placed at'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_voice_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "voice_id" uuid NOT NULL, CONSTRAINT "PK_e8fa66002806a6dd72d5d957d43" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_voice_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_voice_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_voice_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_voice_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_voice_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_voice_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_voice_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_voice_examples"."voice_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_874b2a98730de1891fd563ae67" ON "grammatical_voice_examples"  ("voice_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voice_examples" IS 'A usage example of a grammatical voice'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_voices" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_55a0155a76a3a4523e30081dd83" UNIQUE ("name"), CONSTRAINT "UQ_14cf1f88b6f4bc81195548625a0" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_ade64e04db8d9c7547ce3676613" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_voices"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_voices"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_voices"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_voices"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_voices"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_voices"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_voices"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_voices"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voices" IS 'A grammatical voice: the relationship between subject and verb action'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_fingers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_760ced991fb72a8e90435d56ad6" UNIQUE ("name"), CONSTRAINT "UQ_6004bdfe2528f19143269cb9bcf" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_c7f4110f745e66b6d2ba8d0c5e4" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_fingers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_fingers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_fingers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_fingers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_fingers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_fingers"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hand_fingers"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "hand_fingers"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_fingers" IS 'A finger of the hand'`,
    );
    await queryRunner.query(
      `CREATE TABLE "guidonian_hand_position_syllables" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "guidonian_hand_position_id" uuid NOT NULL, "hexachord_id" uuid NOT NULL, "solfeggio_id" uuid NOT NULL, CONSTRAINT "guidonian_hand_position_syllable_position_hexachord" UNIQUE ("guidonian_hand_position_id", "hexachord_id"), CONSTRAINT "PK_10451bb5dfc662951f805942770" PRIMARY KEY ("id")); COMMENT ON COLUMN "guidonian_hand_position_syllables"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."guidonian_hand_position_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."hexachord_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "guidonian_hand_position_syllables"."solfeggio_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "guidonian_hand_position_syllables" IS 'The syllable a Guidonian hand position takes in one hexachord'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hebrew_letter_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "governs" character varying(16) NOT NULL, CONSTRAINT "UQ_0b8da523c060001bcdcd5aac9b0" UNIQUE ("name"), CONSTRAINT "UQ_994a40cdcc6291bde46f07a31ad" UNIQUE ("slug"), CONSTRAINT "hebrew_letter_class_id_governs" UNIQUE ("id", "governs"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "hebrew_letter_class_governs_kind" CHECK ("governs" IN ('element', 'planet', 'sign')), CONSTRAINT "PK_5f3af63a575f05c1d2d74a7b5cc" PRIMARY KEY ("id")); COMMENT ON COLUMN "hebrew_letter_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letter_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hebrew_letter_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hebrew_letter_classes"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "hebrew_letter_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "hebrew_letter_classes"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "hebrew_letter_classes"."governs" IS 'What the class''s letters govern: an element, a planet or a sign'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hebrew_letter_classes" IS 'A class of Hebrew letter and what its letters govern'`,
    );
    await queryRunner.query(
      `CREATE TABLE "rune_aetts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "note" text, "symbol" character varying(32), "emoji" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_80f1fbdb3a82ef84a50c4e85500" UNIQUE ("name"), CONSTRAINT "UQ_61cf889a3f1505c9679333deb34" UNIQUE ("slug"), CONSTRAINT "symbol_text_characters" CHECK ("symbol" ~ '^[^\\s\\uFE0F\\U0001F300-\\U0001F6FF\\U0001F780-\\U0001FAFF]+$'), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "emoji_characters" CHECK ("emoji" ~ '^([0-9#*]\\uFE0F\\u20E3|[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*(\\u200D[\\U0001F000-\\U0001F6FF\\U0001F780-\\U0001FAFF\\u2600-\\u27BF\\u2300-\\u23FF\\u2B00-\\u2BFF\\u2194-\\u2199\\u21A9\\u21AA\\u3030\\u303D\\u3297\\u3299\\u00A9\\u00AE\\u203C\\u2049\\u2122\\u2139\\u24C2\\u25AA-\\u25FE][\\uFE0F\\U0001F3FB-\\U0001F3FF]*)*)+$'), CONSTRAINT "PK_1149b8a247911b86cd74a6dc16e" PRIMARY KEY ("id")); COMMENT ON COLUMN "rune_aetts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "rune_aetts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "rune_aetts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "rune_aetts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "rune_aetts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "rune_aetts"."note" IS 'A short note on what the row is or stands for'; COMMENT ON COLUMN "rune_aetts"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "rune_aetts"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "rune_aetts" IS 'An aett of the Elder Futhark'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" ADD CONSTRAINT "FK_e957d28a52161550ae8d1ecb25a" FOREIGN KEY ("aspect_class_id") REFERENCES "aspect_classes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" ADD CONSTRAINT "FK_f3918cf355f1581a05c546b8038" FOREIGN KEY ("metal_id") REFERENCES "metals"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_bb724c22cab826fa8e9110ed145" FOREIGN KEY ("detriment_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_1b6cda2145dc1e80eb69414d702" FOREIGN KEY ("domicile_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_92fad699452df2d74d06728dc08" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_1c27215be748eb69f5594d29549" FOREIGN KEY ("exaltation_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_947cf8be1ef1274422648360cad" FOREIGN KEY ("fall_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_dfcd96d52b55a698ac95c792554" FOREIGN KEY ("modality_id") REFERENCES "modalities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_a9ae5a938dda6428080a356caf0" FOREIGN KEY ("polarity_id") REFERENCES "polarities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" ADD CONSTRAINT "FK_3633a96d5b73771f1caaaab5d71" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "body_regions" ADD CONSTRAINT "FK_cb0fc8fdd214f71cdfc1a01ddda" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_ranks" ADD CONSTRAINT "FK_bbb9792f140f5e58b7788ab568a" FOREIGN KEY ("sefirah_id") REFERENCES "sefirahs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_suits" ADD CONSTRAINT "FK_520554e35d4b3e1ca8d00be592b" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_314e9ce879ea0b9f9061644ff42" FOREIGN KEY ("asteroid_id") REFERENCES "astrology_asteroids"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_d6fac1b97ef8417cb2e32b35117" FOREIGN KEY ("card_rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_9bb0e82415a97dc39d633b63ef6" FOREIGN KEY ("chakra_id") REFERENCES "chakras"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_f60e72d323273101c697ef7b1cf" FOREIGN KEY ("deck_id") REFERENCES "card_decks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_b2c293687c2c4ead50804930a2f" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_19484a5392a6ed02f690dd94dff" FOREIGN KEY ("modality_id") REFERENCES "modalities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_90d05670f4326472190ba5e9516" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_1a8a73ec7d2350f6ec4f7a11f40" FOREIGN KEY ("playing_card_suit_id") REFERENCES "playing_card_suits"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_9b585f35fb2049795faa6178479" FOREIGN KEY ("polarity_id") REFERENCES "polarities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_dad31afbb7c5de82a96b1f410f7" FOREIGN KEY ("sefirah_id") REFERENCES "sefirahs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_21f1a80a79a2002260c74cee7a3" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "playing_card_suits" ADD CONSTRAINT "FK_ab949c3f0b60d217fa64039b316" FOREIGN KEY ("tarot_suit_id") REFERENCES "card_suits"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" ADD CONSTRAINT "FK_dd61e1daf08218174bfc5d6139a" FOREIGN KEY ("astrology_decan_id") REFERENCES "astrology_decans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" ADD CONSTRAINT "FK_d9654f616f5ee13d7d5f88e4b9a" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" ADD CONSTRAINT "FK_b20a860a779c149db1c3aa5b2c1" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_00f31040cd906765382319e91ae" FOREIGN KEY ("card_rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_62b0bf861471cc4847921cdfd4b" FOREIGN KEY ("chakra_id") REFERENCES "chakras"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_2447dac81e63812c38623bcf0b5" FOREIGN KEY ("deck_id") REFERENCES "card_decks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_7f2520b5595e28cb7468074cf23" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_b2a3b0dd9e38787980e103c7ff5" FOREIGN KEY ("hebrew_letter_id") REFERENCES "hebrew_letters"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_ae76002c2e16a09b47116bc1ad3" FOREIGN KEY ("modality_id") REFERENCES "modalities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_2c96c87809d0fcad391e02f9338" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_31bd1745d3b6b83e523c024b5f0" FOREIGN KEY ("polarity_id") REFERENCES "polarities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_5a05d9a64fc4d05801517995148" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_36cc101459255a9f5d793709989" FOREIGN KEY ("astrology_sign_decan_id") REFERENCES "astrology_sign_decans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4" FOREIGN KEY ("suit_id") REFERENCES "card_suits"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" ADD CONSTRAINT "FK_fde800f3e2eb99ac8ab40d58c62" FOREIGN KEY ("angelic_choir_sphere_id") REFERENCES "angelic_choir_spheres"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sins" ADD CONSTRAINT "FK_f82d3067aff0815b5134e524604" FOREIGN KEY ("virtue_id") REFERENCES "virtues"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "gemstones" ADD CONSTRAINT "FK_90020a8c81f8c28683f825b24ad" FOREIGN KEY ("color_id") REFERENCES "colors"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" ADD CONSTRAINT "FK_ded7577fe9c2b022b48bccd0572" FOREIGN KEY ("finger_id") REFERENCES "hand_fingers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" ADD CONSTRAINT "FK_9e2cde017137a32bd6b025398af" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" ADD CONSTRAINT "FK_6554121ef3f6bbc995235f5e900" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" ADD CONSTRAINT "FK_340ed7a4c6df53ef7d4bb713448" FOREIGN KEY ("finger_id") REFERENCES "hand_fingers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" ADD CONSTRAINT "FK_3668e9f77ae52f74093a385d823" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" ADD CONSTRAINT "FK_5ab02f5ce622b486d845dd47b0c" FOREIGN KEY ("alternate_pitch_id") REFERENCES "pitches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" ADD CONSTRAINT "FK_f89eb77d856fb59214d13264296" FOREIGN KEY ("hand_phalanx_id") REFERENCES "hand_phalanxes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" ADD CONSTRAINT "FK_c4cfa99bf3c72c0f88d011ed708" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" ADD CONSTRAINT "FK_d4e733a5c754c6beeda948e7649" FOREIGN KEY ("color_id") REFERENCES "colors"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" ADD CONSTRAINT "FK_04bc34be446ff0135121aec92c6" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" ADD CONSTRAINT "FK_e097bb9151b98d570e3a012d99e" FOREIGN KEY ("solfeggio_id") REFERENCES "solfeggios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_5fbdcabf617fe1a4851aa36ddc0" FOREIGN KEY ("element_id") REFERENCES "elements"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_c3f55a61780a46044e495fb07cd" FOREIGN KEY ("first_sefirah_id") REFERENCES "sefirahs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_9884f1bf7869518c437d3813506" FOREIGN KEY ("class_id", "governs") REFERENCES "hebrew_letter_classes"("id","governs") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_0491b109b92ff86a895e2d93745" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_0c828ccb72d9cc8e2f31ed41bde" FOREIGN KEY ("second_sefirah_id") REFERENCES "sefirahs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_a06e634e6001f91f906a9890d6e" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "runes" ADD CONSTRAINT "FK_0d41e267b90cbd52f98b7d0558c" FOREIGN KEY ("aett_id") REFERENCES "rune_aetts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" ADD CONSTRAINT "FK_6429a68cd5e798e97ba51261776" FOREIGN KEY ("chakra_id") REFERENCES "chakras"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" ADD CONSTRAINT "FK_14d74c97ab8b52e6c3b4832703f" FOREIGN KEY ("color_id") REFERENCES "colors"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" ADD CONSTRAINT "FK_3d4b03f6f0fc111f2b0be9ae150" FOREIGN KEY ("world_id") REFERENCES "kabbalah_worlds"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" ADD CONSTRAINT "FK_9947c09fccb1b6bd15890bbba89" FOREIGN KEY ("grammar_id") REFERENCES "grammars"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammar_examples" ADD CONSTRAINT "FK_a3e71c46b9539d829be1f0e8a22" FOREIGN KEY ("grammar_id") REFERENCES "grammars"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_502a41eac6d006ae84bbee0da76" FOREIGN KEY ("aspect_id") REFERENCES "grammatical_aspects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_8f53405ce09c4bf6215d38454a4" FOREIGN KEY ("deixis_id") REFERENCES "grammatical_deixis"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_0c9dc8f189b2b494100941d5270" FOREIGN KEY ("form_id") REFERENCES "grammatical_forms"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_ebaebd6a4527fc4c233220715e1" FOREIGN KEY ("mood_id") REFERENCES "grammatical_moods"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_24634efddf06c07a70e35b00c50" FOREIGN KEY ("number_id") REFERENCES "grammatical_numbers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_0488852aab670ac337abfc3f739" FOREIGN KEY ("person_id") REFERENCES "grammatical_persons"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_601a5651721d5d5b86db9180551" FOREIGN KEY ("polarity_id") REFERENCES "grammatical_polarities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_7fe65baa643f2ea7b31b13f2c00" FOREIGN KEY ("tense_id") REFERENCES "grammatical_tenses"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" ADD CONSTRAINT "FK_f3e6263149d4549d7187ea7ee5a" FOREIGN KEY ("voice_id") REFERENCES "grammatical_voices"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_aspect_examples" ADD CONSTRAINT "FK_010ec5b1b2318bcf1640ccaaf26" FOREIGN KEY ("aspect_id") REFERENCES "grammatical_aspects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_deixis_examples" ADD CONSTRAINT "FK_29a9dbf69ca64d5d46b06ec965d" FOREIGN KEY ("deixis_id") REFERENCES "grammatical_deixis"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_form_examples" ADD CONSTRAINT "FK_4773c6eaa49ac5e8ba7b5348609" FOREIGN KEY ("form_id") REFERENCES "grammatical_forms"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_mood_examples" ADD CONSTRAINT "FK_83c1b979760d5815c184680c292" FOREIGN KEY ("mood_id") REFERENCES "grammatical_moods"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_number_examples" ADD CONSTRAINT "FK_ffee9484b451c15459e643ad4cb" FOREIGN KEY ("number_id") REFERENCES "grammatical_numbers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_person_examples" ADD CONSTRAINT "FK_947e8d500cc06db5a9e598994ce" FOREIGN KEY ("person_id") REFERENCES "grammatical_persons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_polarity_examples" ADD CONSTRAINT "FK_b4d2fe89116c6334e22306b7c96" FOREIGN KEY ("polarity_id") REFERENCES "grammatical_polarities"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_tense_examples" ADD CONSTRAINT "FK_4f1bc916ce964ab9792fcf7b2d3" FOREIGN KEY ("tense_id") REFERENCES "grammatical_tenses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_voice_examples" ADD CONSTRAINT "FK_9e2c8b9397ef68fcd17b7bd9a80" FOREIGN KEY ("voice_id") REFERENCES "grammatical_voices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" ADD CONSTRAINT "FK_9e7e2e6f97db5d31cec5236fcba" FOREIGN KEY ("guidonian_hand_position_id") REFERENCES "guidonian_hand_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" ADD CONSTRAINT "FK_e95e5a4611cd6427f85a3cd859b" FOREIGN KEY ("hexachord_id") REFERENCES "hexachords"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" ADD CONSTRAINT "FK_6c55be084ae0113f41d14204ac6" FOREIGN KEY ("solfeggio_id") REFERENCES "solfeggios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" DROP CONSTRAINT "FK_6c55be084ae0113f41d14204ac6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" DROP CONSTRAINT "FK_e95e5a4611cd6427f85a3cd859b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_position_syllables" DROP CONSTRAINT "FK_9e7e2e6f97db5d31cec5236fcba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_voice_examples" DROP CONSTRAINT "FK_9e2c8b9397ef68fcd17b7bd9a80"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_tense_examples" DROP CONSTRAINT "FK_4f1bc916ce964ab9792fcf7b2d3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_polarity_examples" DROP CONSTRAINT "FK_b4d2fe89116c6334e22306b7c96"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_person_examples" DROP CONSTRAINT "FK_947e8d500cc06db5a9e598994ce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_number_examples" DROP CONSTRAINT "FK_ffee9484b451c15459e643ad4cb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_mood_examples" DROP CONSTRAINT "FK_83c1b979760d5815c184680c292"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_form_examples" DROP CONSTRAINT "FK_4773c6eaa49ac5e8ba7b5348609"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_deixis_examples" DROP CONSTRAINT "FK_29a9dbf69ca64d5d46b06ec965d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_aspect_examples" DROP CONSTRAINT "FK_010ec5b1b2318bcf1640ccaaf26"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_f3e6263149d4549d7187ea7ee5a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_7fe65baa643f2ea7b31b13f2c00"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_601a5651721d5d5b86db9180551"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_0488852aab670ac337abfc3f739"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_24634efddf06c07a70e35b00c50"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_ebaebd6a4527fc4c233220715e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_0c9dc8f189b2b494100941d5270"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_8f53405ce09c4bf6215d38454a4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammars" DROP CONSTRAINT "FK_502a41eac6d006ae84bbee0da76"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammar_examples" DROP CONSTRAINT "FK_a3e71c46b9539d829be1f0e8a22"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" DROP CONSTRAINT "FK_9947c09fccb1b6bd15890bbba89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" DROP CONSTRAINT "FK_3d4b03f6f0fc111f2b0be9ae150"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" DROP CONSTRAINT "FK_14d74c97ab8b52e6c3b4832703f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" DROP CONSTRAINT "FK_6429a68cd5e798e97ba51261776"`,
    );
    await queryRunner.query(
      `ALTER TABLE "runes" DROP CONSTRAINT "FK_0d41e267b90cbd52f98b7d0558c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_a06e634e6001f91f906a9890d6e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_0c828ccb72d9cc8e2f31ed41bde"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_0491b109b92ff86a895e2d93745"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_9884f1bf7869518c437d3813506"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_c3f55a61780a46044e495fb07cd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_5fbdcabf617fe1a4851aa36ddc0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" DROP CONSTRAINT "FK_e097bb9151b98d570e3a012d99e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" DROP CONSTRAINT "FK_04bc34be446ff0135121aec92c6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" DROP CONSTRAINT "FK_d4e733a5c754c6beeda948e7649"`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" DROP CONSTRAINT "FK_c4cfa99bf3c72c0f88d011ed708"`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" DROP CONSTRAINT "FK_f89eb77d856fb59214d13264296"`,
    );
    await queryRunner.query(
      `ALTER TABLE "guidonian_hand_positions" DROP CONSTRAINT "FK_5ab02f5ce622b486d845dd47b0c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" DROP CONSTRAINT "FK_3668e9f77ae52f74093a385d823"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" DROP CONSTRAINT "FK_340ed7a4c6df53ef7d4bb713448"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" DROP CONSTRAINT "FK_6554121ef3f6bbc995235f5e900"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" DROP CONSTRAINT "FK_9e2cde017137a32bd6b025398af"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" DROP CONSTRAINT "FK_ded7577fe9c2b022b48bccd0572"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP CONSTRAINT "FK_90020a8c81f8c28683f825b24ad"`,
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
      `ALTER TABLE "sins" DROP CONSTRAINT "FK_f82d3067aff0815b5134e524604"`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" DROP CONSTRAINT "FK_fde800f3e2eb99ac8ab40d58c62"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_36cc101459255a9f5d793709989"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_5a05d9a64fc4d05801517995148"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_31bd1745d3b6b83e523c024b5f0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_2c96c87809d0fcad391e02f9338"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_ae76002c2e16a09b47116bc1ad3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_b2a3b0dd9e38787980e103c7ff5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_7f2520b5595e28cb7468074cf23"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_2447dac81e63812c38623bcf0b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_62b0bf861471cc4847921cdfd4b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_00f31040cd906765382319e91ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" DROP CONSTRAINT "FK_b20a860a779c149db1c3aa5b2c1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" DROP CONSTRAINT "FK_d9654f616f5ee13d7d5f88e4b9a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_sign_decans" DROP CONSTRAINT "FK_dd61e1daf08218174bfc5d6139a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "playing_card_suits" DROP CONSTRAINT "FK_ab949c3f0b60d217fa64039b316"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_21f1a80a79a2002260c74cee7a3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_dad31afbb7c5de82a96b1f410f7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_9b585f35fb2049795faa6178479"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_1a8a73ec7d2350f6ec4f7a11f40"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_90d05670f4326472190ba5e9516"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_19484a5392a6ed02f690dd94dff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_b2c293687c2c4ead50804930a2f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_f60e72d323273101c697ef7b1cf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_9bb0e82415a97dc39d633b63ef6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_d6fac1b97ef8417cb2e32b35117"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_314e9ce879ea0b9f9061644ff42"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_suits" DROP CONSTRAINT "FK_520554e35d4b3e1ca8d00be592b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_ranks" DROP CONSTRAINT "FK_bbb9792f140f5e58b7788ab568a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "body_regions" DROP CONSTRAINT "FK_cb0fc8fdd214f71cdfc1a01ddda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" DROP CONSTRAINT "FK_3633a96d5b73771f1caaaab5d71"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_a9ae5a938dda6428080a356caf0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_dfcd96d52b55a698ac95c792554"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_947cf8be1ef1274422648360cad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_1c27215be748eb69f5594d29549"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_92fad699452df2d74d06728dc08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_1b6cda2145dc1e80eb69414d702"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_bb724c22cab826fa8e9110ed145"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" DROP CONSTRAINT "FK_f3918cf355f1581a05c546b8038"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" DROP CONSTRAINT "FK_e957d28a52161550ae8d1ecb25a"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "rune_aetts" IS NULL`);
    await queryRunner.query(`DROP TABLE "rune_aetts"`);
    await queryRunner.query(`COMMENT ON TABLE "hebrew_letter_classes" IS NULL`);
    await queryRunner.query(`DROP TABLE "hebrew_letter_classes"`);
    await queryRunner.query(
      `COMMENT ON TABLE "guidonian_hand_position_syllables" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "guidonian_hand_position_syllables"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_fingers" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_fingers"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_voices" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_voices"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voice_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_874b2a98730de1891fd563ae67"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_voice_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_tenses" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_tenses"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tense_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_a46e8839e30e65b2b273399b1f"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_tense_examples"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarities" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_polarities"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarity_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_fde0e0ad9befcae91ab49d77c8"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_polarity_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_persons" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_persons"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_person_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_74bc75e41ad9a5fe773027f162"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_person_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_numbers" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_numbers"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_number_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_40a98778c182319ed55394ebc8"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_number_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_moods" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_moods"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_mood_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_5667c3e3ee18ee00401532d3f7"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_mood_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_forms" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_forms"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_form_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_109ca95ef4454a109898a2a023"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_form_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_deixis" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_deixis"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_a8a19eda6d33d039cddc876ae9"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_deixis_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_aspects" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_aspects"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspect_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_63c3f19cb6c2cebd3437e1f6a3"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_aspect_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammars" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammars"`);
    await queryRunner.query(`COMMENT ON TABLE "grammar_examples" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_a7a3c4d9f5b40944b6a7cf90c2"`,
    );
    await queryRunner.query(`DROP TABLE "grammar_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "affirmations" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_2437627b38e7315170877257b8"`,
    );
    await queryRunner.query(`DROP TABLE "affirmations"`);
    await queryRunner.query(
      `DROP TYPE "affirmancy"."affirmation_subject_type"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "solfeggios" IS NULL`);
    await queryRunner.query(`DROP TABLE "solfeggios"`);
    await queryRunner.query(`COMMENT ON TABLE "sefirahs" IS NULL`);
    await queryRunner.query(`DROP TABLE "sefirahs"`);
    await queryRunner.query(`COMMENT ON TABLE "runes" IS NULL`);
    await queryRunner.query(`DROP TABLE "runes"`);
    await queryRunner.query(`COMMENT ON TABLE "hebrew_letters" IS NULL`);
    await queryRunner.query(`DROP TABLE "hebrew_letters"`);
    await queryRunner.query(`COMMENT ON TABLE "chakras" IS NULL`);
    await queryRunner.query(`DROP TABLE "chakras"`);
    await queryRunner.query(`COMMENT ON TABLE "pitches" IS NULL`);
    await queryRunner.query(`DROP TABLE "pitches"`);
    await queryRunner.query(`COMMENT ON TABLE "hexachords" IS NULL`);
    await queryRunner.query(`DROP TABLE "hexachords"`);
    await queryRunner.query(
      `COMMENT ON TABLE "guidonian_hand_positions" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "guidonian_hand_positions"`);
    await queryRunner.query(`COMMENT ON TABLE "palm_lines" IS NULL`);
    await queryRunner.query(`DROP TABLE "palm_lines"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_regions" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_regions"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_phalanxes" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_phalanxes"`);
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
    await queryRunner.query(`COMMENT ON TABLE "virtues" IS NULL`);
    await queryRunner.query(`DROP TABLE "virtues"`);
    await queryRunner.query(`COMMENT ON TABLE "sins" IS NULL`);
    await queryRunner.query(`DROP TABLE "sins"`);
    await queryRunner.query(`COMMENT ON TABLE "angelic_choir_spheres" IS NULL`);
    await queryRunner.query(`DROP TABLE "angelic_choir_spheres"`);
    await queryRunner.query(`COMMENT ON TABLE "angelic_choirs" IS NULL`);
    await queryRunner.query(`DROP TABLE "angelic_choirs"`);
    await queryRunner.query(`COMMENT ON TABLE "tarot_cards" IS NULL`);
    await queryRunner.query(`DROP TABLE "tarot_cards"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_sign_decans" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_sign_decans"`);
    await queryRunner.query(`COMMENT ON TABLE "playing_card_suits" IS NULL`);
    await queryRunner.query(`DROP TABLE "playing_card_suits"`);
    await queryRunner.query(`COMMENT ON TABLE "lenormand_cards" IS NULL`);
    await queryRunner.query(`DROP TABLE "lenormand_cards"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_decans" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_decans"`);
    await queryRunner.query(`COMMENT ON TABLE "card_suits" IS NULL`);
    await queryRunner.query(`DROP TABLE "card_suits"`);
    await queryRunner.query(`COMMENT ON TABLE "card_ranks" IS NULL`);
    await queryRunner.query(`DROP TABLE "card_ranks"`);
    await queryRunner.query(`COMMENT ON TABLE "card_decks" IS NULL`);
    await queryRunner.query(`DROP TABLE "card_decks"`);
    await queryRunner.query(`COMMENT ON TABLE "body_regions" IS NULL`);
    await queryRunner.query(`DROP TABLE "body_regions"`);
    await queryRunner.query(`COMMENT ON TABLE "weekdays" IS NULL`);
    await queryRunner.query(`DROP TABLE "weekdays"`);
    await queryRunner.query(`COMMENT ON TABLE "polarities" IS NULL`);
    await queryRunner.query(`DROP TABLE "polarities"`);
    await queryRunner.query(`COMMENT ON TABLE "modalities" IS NULL`);
    await queryRunner.query(`DROP TABLE "modalities"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_signs" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_signs"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_planets" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_planets"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_nodes" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_nodes"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_houses" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_houses"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_asteroids" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_asteroids"`);
    await queryRunner.query(`COMMENT ON TABLE "astrology_aspects" IS NULL`);
    await queryRunner.query(`DROP TABLE "astrology_aspects"`);
    await queryRunner.query(`COMMENT ON TABLE "aspect_classes" IS NULL`);
    await queryRunner.query(`DROP TABLE "aspect_classes"`);
  }
}
