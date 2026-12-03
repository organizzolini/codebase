import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the whole schema. Two things are edited by hand: the combination
 * unique constraint is `NULLS NOT DISTINCT`, which TypeORM cannot declare, and
 * each direction starts with the timeouts squawk wants. The subject rank
 * constraint is deferrable, as the generator writes it inline in the table.
 */
export class Migration1796263889859 implements MigrationInterface {
  name = "Migration1796263889859";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "aspect_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_084b81adb9fca72117c3d043a09" UNIQUE ("name"), CONSTRAINT "UQ_ed0178f31fc3bf775423a8dca92" UNIQUE ("slug"), CONSTRAINT "PK_8010555b6495416b2890e9929cf" PRIMARY KEY ("id")); COMMENT ON COLUMN "aspect_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "aspect_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "aspect_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "aspect_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "aspect_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "aspect_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "aspect_classes"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "aspect_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "aspect_classes"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "aspect_classes" IS 'A class of astrology aspect'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_aspects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "angle" numeric(6,2) NOT NULL, "fraction_denominator" bigint NOT NULL, "fraction_numerator" bigint NOT NULL, "subject_id" uuid NOT NULL, "aspect_class_id" uuid NOT NULL, CONSTRAINT "REL_8d0e56092339bb1df11fce3ebc" UNIQUE ("subject_id"), CONSTRAINT "astrology_aspect_fraction_positive" CHECK ("fraction_numerator" > 0 AND "fraction_denominator" > 0), CONSTRAINT "astrology_aspect_angle_range" CHECK ("angle" >= 0 AND "angle" < 360), CONSTRAINT "PK_5ee019344e2488b845351efd939" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_aspects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_aspects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_aspects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_aspects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_aspects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_aspects"."angle" IS 'The angle between the two points, in degrees'; COMMENT ON COLUMN "astrology_aspects"."fraction_denominator" IS 'The denominator of the aspect''s fraction of a circle'; COMMENT ON COLUMN "astrology_aspects"."fraction_numerator" IS 'The numerator of the aspect''s fraction of a circle'; COMMENT ON COLUMN "astrology_aspects"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_aspects"."aspect_class_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_aspects" IS 'The typed row of an astrology aspect subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_asteroids" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_4e3ff5e2c60df24be38b0c8dd0" UNIQUE ("subject_id"), CONSTRAINT "PK_0aac70ce33bfe12459b6bf1c27b" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_asteroids"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_asteroids"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_asteroids"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_asteroids"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_asteroids"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_asteroids"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_asteroids" IS 'The typed row of an astrology asteroid subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_houses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_af8b419f493415442d297d0a6f" UNIQUE ("subject_id"), CONSTRAINT "PK_1a559775e2c11d610712840a6fe" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_houses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_houses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_houses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_houses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_houses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_houses"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_houses" IS 'The typed row of an astrology house subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_nodes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_7835192e2a7fd0d562cd67c14b" UNIQUE ("subject_id"), CONSTRAINT "PK_f1df008a52c8571fadac392aae0" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_nodes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_nodes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_nodes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_nodes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_nodes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_nodes"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_nodes" IS 'The typed row of an astrology node subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_planets" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "metal_id" uuid, CONSTRAINT "REL_9e133060c93759c39cd77e9ca3" UNIQUE ("subject_id"), CONSTRAINT "PK_cf5e4bd0270c6052b7404b459df" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_planets"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_planets"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_planets"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_planets"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_planets"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_planets"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_planets"."metal_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_planets" IS 'The typed row of an astrology planet subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_signs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "detriment_planet_id" uuid, "domicile_planet_id" uuid, "element_id" uuid, "exaltation_planet_id" uuid, "fall_planet_id" uuid, "modality_id" uuid, "polarity_id" uuid, CONSTRAINT "REL_bc74a8a1b6bd8081b0e49f309f" UNIQUE ("subject_id"), CONSTRAINT "PK_42e47b3a6377c2551512c0fdc48" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_signs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_signs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_signs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_signs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_signs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."detriment_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."domicile_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."exaltation_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."fall_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_signs" IS 'The typed row of an astrology sign subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "modalities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "chemical" character varying(32) NOT NULL, "subject_id" uuid NOT NULL, CONSTRAINT "REL_8670f65054018b339e61af6c1a" UNIQUE ("subject_id"), CONSTRAINT "PK_4135bf3c2e5bb971c20b08bbef1" PRIMARY KEY ("id")); COMMENT ON COLUMN "modalities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "modalities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "modalities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "modalities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "modalities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "modalities"."chemical" IS 'The alchemical element of the modality (e.g. ''Sulfur'')'; COMMENT ON COLUMN "modalities"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "modalities" IS 'The typed row of a modality subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "polarities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_aa6800233516fb3fc9731414c4" UNIQUE ("subject_id"), CONSTRAINT "PK_b6fa029c6c73fff6a120b50c48a" PRIMARY KEY ("id")); COMMENT ON COLUMN "polarities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "polarities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "polarities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "polarities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "polarities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "polarities"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "polarities" IS 'The typed row of a polarity subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "weekdays" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "planet_id" uuid NOT NULL, CONSTRAINT "REL_96ffd48fd1e1e32829095be6a5" UNIQUE ("subject_id"), CONSTRAINT "PK_ff746550a4920cf6773b53177e4" PRIMARY KEY ("id")); COMMENT ON COLUMN "weekdays"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "weekdays"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "weekdays"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "weekdays"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "weekdays"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "weekdays"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "weekdays"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "weekdays" IS 'The typed row of a weekday subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "body_regions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "body_region_sign" UNIQUE ("sign_id"), CONSTRAINT "REL_0eefaceb30cabc7eb2ef3cc237" UNIQUE ("subject_id"), CONSTRAINT "PK_1619263684e2d3a6f7036757b51" PRIMARY KEY ("id")); COMMENT ON COLUMN "body_regions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "body_regions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "body_regions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "body_regions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "body_regions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "body_regions"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "body_regions"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "body_regions" IS 'The typed row of a body region subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_decks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, CONSTRAINT "UQ_bcfe2d84b4ccb60327cf8ddd5e6" UNIQUE ("name"), CONSTRAINT "UQ_a6795eb6bbae4de842132440569" UNIQUE ("slug"), CONSTRAINT "PK_7e412973b86944dab43f4686eb1" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_decks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_decks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_decks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_decks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_decks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_decks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_decks"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_decks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_decks"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_decks"."latin_name" IS 'The Latin name of the deck (e.g. ''Tarocus'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_decks" IS 'A deck of cards'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_ranks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "numeral" character varying(8) NOT NULL, "sefirah_id" uuid NOT NULL, CONSTRAINT "UQ_7c917e0a1c7991c2a898397d43a" UNIQUE ("name"), CONSTRAINT "UQ_b17d63b26d0050c76138854064e" UNIQUE ("slug"), CONSTRAINT "PK_0a18ce5111305db7e91005b037c" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_ranks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_ranks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_ranks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_ranks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_ranks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_ranks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_ranks"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_ranks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_ranks"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_ranks"."latin_name" IS 'The Latin name of the rank (e.g. ''Duo'')'; COMMENT ON COLUMN "card_ranks"."numeral" IS 'The Roman numeral of the rank (e.g. ''XI'')'; COMMENT ON COLUMN "card_ranks"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_ranks" IS 'A card rank, with its Latin name, numeral and Sefirah'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "element_id" uuid, CONSTRAINT "UQ_2dd9a586297ef2b9626dbdd1373" UNIQUE ("name"), CONSTRAINT "UQ_e782f3936f03eb3905d5f80442d" UNIQUE ("slug"), CONSTRAINT "PK_8d949305b709ccf2cba04efcb40" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_suits"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "card_suits"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Eques'')'; COMMENT ON COLUMN "card_suits"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_suits" IS 'A tarot suit or the major arcana, with its element'`,
    );
    await queryRunner.query(
      `CREATE TABLE "decans" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "position" bigint NOT NULL, "planet_id" uuid NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "UQ_5ae76ae8a8c3fd7450ba11656cb" UNIQUE ("name"), CONSTRAINT "UQ_48cb5a456d492708e6e810903ba" UNIQUE ("slug"), CONSTRAINT "decan_sign_position" UNIQUE ("sign_id", "position"), CONSTRAINT "decan_position_range" CHECK ("position" BETWEEN 1 AND 3), CONSTRAINT "PK_1e56a7ccf9cffc7b6ec92ce3720" PRIMARY KEY ("id")); COMMENT ON COLUMN "decans"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "decans"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "decans"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "decans"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "decans"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "decans"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "decans"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "decans"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "decans"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "decans"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "decans"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "decans"."position" IS 'Which third of the sign the decan is, 1 to 3'; COMMENT ON COLUMN "decans"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "decans"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "decans" IS 'A decan: a third of a zodiac sign and the planet that rules it'`,
    );
    await queryRunner.query(
      `CREATE TABLE "lenormand_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "asteroid_id" uuid, "chakra_id" uuid NOT NULL, "deck_id" uuid NOT NULL, "element_id" uuid NOT NULL, "modality_id" uuid NOT NULL, "planet_id" uuid, "playing_card_suit_id" uuid NOT NULL, "polarity_id" uuid NOT NULL, "card_rank_id" uuid NOT NULL, "sefirah_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "REL_175ae156d92d5cd422b011a3d7" UNIQUE ("subject_id"), CONSTRAINT "lenormand_card_planet_or_asteroid" CHECK ("planet_id" IS NULL OR "asteroid_id" IS NULL), CONSTRAINT "PK_ff98fcc7d54a296a6a673db8454" PRIMARY KEY ("id")); COMMENT ON COLUMN "lenormand_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "lenormand_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "lenormand_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "lenormand_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "lenormand_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Eques'')'; COMMENT ON COLUMN "lenormand_cards"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."asteroid_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."playing_card_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."card_rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "lenormand_cards" IS 'The typed row of a Lenormand card subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "playing_card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "tarot_suit_id" uuid NOT NULL, CONSTRAINT "UQ_13ea97be7905ad3398f4edbbc09" UNIQUE ("name"), CONSTRAINT "UQ_18c88e016dd5f89dfbb4b79b551" UNIQUE ("slug"), CONSTRAINT "PK_73ee30c4b79370d04c37a50abfd" PRIMARY KEY ("id")); COMMENT ON COLUMN "playing_card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "playing_card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "playing_card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "playing_card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "playing_card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "playing_card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "playing_card_suits"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "playing_card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "playing_card_suits"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "playing_card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Corda'')'; COMMENT ON COLUMN "playing_card_suits"."tarot_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "playing_card_suits" IS 'A playing-card suit and the tarot suit it maps to'`,
    );
    await queryRunner.query(
      `CREATE TABLE "tarot_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "chakra_id" uuid NOT NULL, "decan_id" uuid, "deck_id" uuid NOT NULL, "element_id" uuid NOT NULL, "hebrew_letter_id" uuid, "modality_id" uuid NOT NULL, "planet_id" uuid, "polarity_id" uuid NOT NULL, "card_rank_id" uuid, "sign_id" uuid, "suit_id" uuid NOT NULL, CONSTRAINT "tarot_card_suit_card_rank" UNIQUE ("suit_id", "card_rank_id"), CONSTRAINT "tarot_card_hebrew_letter" UNIQUE ("hebrew_letter_id"), CONSTRAINT "tarot_card_decan" UNIQUE ("decan_id"), CONSTRAINT "REL_5c142af7e7810bfb17bf693d5f" UNIQUE ("subject_id"), CONSTRAINT "tarot_card_shape" CHECK (("card_rank_id" IS NULL AND "hebrew_letter_id" IS NOT NULL AND "decan_id" IS NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NOT NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NULL AND "sign_id" IS NOT NULL AND "planet_id" IS NOT NULL)), CONSTRAINT "PK_bc9998a7fa35b9926394a56beb2" PRIMARY KEY ("id")); COMMENT ON COLUMN "tarot_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "tarot_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "tarot_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "tarot_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "tarot_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Magus'')'; COMMENT ON COLUMN "tarot_cards"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."decan_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."hebrew_letter_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."card_rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "tarot_cards" IS 'The typed row of a tarot card subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "angelic_choirs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "sphere_id" uuid NOT NULL, CONSTRAINT "REL_0bdfbbd2b5e3bf086cdfc54472" UNIQUE ("subject_id"), CONSTRAINT "PK_c180538752a8d097255bc8a2a96" PRIMARY KEY ("id")); COMMENT ON COLUMN "angelic_choirs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choirs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "angelic_choirs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "angelic_choirs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "angelic_choirs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "angelic_choirs"."latin_name" IS 'The Latin name of the choir (e.g. ''Seraphini'')'; COMMENT ON COLUMN "angelic_choirs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choirs"."sphere_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "angelic_choirs" IS 'The typed row of an angelic choir subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "choir_spheres" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_14eb254d6d20ed03fb552d78084" UNIQUE ("name"), CONSTRAINT "UQ_4ec2abfaa0308b064da5f384600" UNIQUE ("slug"), CONSTRAINT "PK_c74fb2b86dfa3753a3a94be43bc" PRIMARY KEY ("id")); COMMENT ON COLUMN "choir_spheres"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "choir_spheres"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "choir_spheres"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "choir_spheres"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "choir_spheres"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "choir_spheres"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "choir_spheres"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "choir_spheres"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "choir_spheres"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "choir_spheres"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "choir_spheres"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "choir_spheres" IS 'A sphere of angelic choirs'`,
    );
    await queryRunner.query(
      `CREATE TABLE "sins" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "virtue_id" uuid NOT NULL, CONSTRAINT "sin_virtue" UNIQUE ("virtue_id"), CONSTRAINT "REL_16a81950465011de2aa7171f95" UNIQUE ("subject_id"), CONSTRAINT "PK_7d0f6afedb0ff4610700b73447e" PRIMARY KEY ("id")); COMMENT ON COLUMN "sins"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sins"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "sins"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "sins"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "sins"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "sins"."latin_name" IS 'The Latin name of the sin (e.g. ''Superbia'')'; COMMENT ON COLUMN "sins"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sins"."virtue_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "sins" IS 'The typed row of a sin subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "virtues" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, CONSTRAINT "REL_debd92fd5b2af68d01a218cbd7" UNIQUE ("subject_id"), CONSTRAINT "PK_3b3e0a9b9072489dcb1490b28a8" PRIMARY KEY ("id")); COMMENT ON COLUMN "virtues"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "virtues"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "virtues"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "virtues"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "virtues"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "virtues"."latin_name" IS 'The Latin name of the virtue (e.g. ''Humilitas'')'; COMMENT ON COLUMN "virtues"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "virtues" IS 'The typed row of a virtue subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "colors" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_9e78bc8135deddb6e3cdceebc1" UNIQUE ("subject_id"), CONSTRAINT "PK_3a62edc12d29307872ab1777ced" PRIMARY KEY ("id")); COMMENT ON COLUMN "colors"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "colors"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "colors"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "colors"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "colors"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "colors"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "colors" IS 'The typed row of a color subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "directions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_a6080721aab2adea433a8b8fde4" UNIQUE ("name"), CONSTRAINT "UQ_97eb0383ef2bf27cbb7835e77ca" UNIQUE ("slug"), CONSTRAINT "PK_f619ca47644a835bd091e8b9814" PRIMARY KEY ("id")); COMMENT ON COLUMN "directions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "directions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "directions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "directions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "directions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "directions"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "directions"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "directions"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "directions"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "directions"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "directions"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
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
      `CREATE TABLE "element_operators" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_33c9f50056106a8aed107ac7e80" UNIQUE ("name"), CONSTRAINT "UQ_37999eacac4eb5f504e4b4d46cb" UNIQUE ("slug"), CONSTRAINT "PK_e0a38c11bb4e992bbb1845d0e19" PRIMARY KEY ("id")); COMMENT ON COLUMN "element_operators"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "element_operators"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "element_operators"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "element_operators"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "element_operators"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "element_operators"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "element_operators"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "element_operators"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "element_operators"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "element_operators"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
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
      `CREATE TABLE "seasons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_72fcc25659fefafe9afc816844a" UNIQUE ("name"), CONSTRAINT "UQ_af1192bab80276588ff3f278a89" UNIQUE ("slug"), CONSTRAINT "PK_cb8ed53b5fe109dcd4a4449ec9d" PRIMARY KEY ("id")); COMMENT ON COLUMN "seasons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "seasons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "seasons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "seasons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "seasons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "seasons"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "seasons"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "seasons"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "seasons"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "seasons"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "seasons"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "seasons" IS 'A season or festival season'`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_of_days" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_a6c39d510030e08ced5bb8c4fa8" UNIQUE ("name"), CONSTRAINT "UQ_1a1bb442f6ef6ca71fc0bdfb788" UNIQUE ("slug"), CONSTRAINT "PK_bd2c3064cb4092785707c419b50" PRIMARY KEY ("id")); COMMENT ON COLUMN "time_of_days"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "time_of_days"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "time_of_days"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "time_of_days"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "time_of_days"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "time_of_days"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "time_of_days"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "time_of_days"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "time_of_days"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "time_of_days"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "time_of_days" IS 'A time of day'`,
    );
    await queryRunner.query(
      `CREATE TABLE "affirmations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "thread_id" uuid NOT NULL, "grammatical_combination_id" uuid NOT NULL, "subject_id" uuid NOT NULL, CONSTRAINT "affirmation_rank" UNIQUE ("thread_id", "grammatical_combination_id", "rank"), CONSTRAINT "affirmation_rank_positive" CHECK ("rank" >= 1), CONSTRAINT "PK_e4b0183f2f9c1e6d28aaa23a9a4" PRIMARY KEY ("id")); COMMENT ON COLUMN "affirmations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "affirmations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "affirmations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "affirmations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "affirmations"."rank" IS 'The rank among the combination''s affirmations in the run, from 1'; COMMENT ON COLUMN "affirmations"."text" IS 'The affirmation, without its trailing period'; COMMENT ON COLUMN "affirmations"."thread_id" IS 'The LangGraph thread of the run that wrote it; not a foreign key'; COMMENT ON COLUMN "affirmations"."grammatical_combination_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmations"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a08a1792fd8654ee9d0ada57cb" ON "affirmations"  ("subject_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "affirmations" IS 'An affirmation that passed validation for a subject and a grammatical combination'`,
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
      `CREATE TABLE "grammatical_aspects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_32408eb4146e49572e53c68a206" UNIQUE ("name"), CONSTRAINT "UQ_5eed445c6a2eeb4a0e27df09d61" UNIQUE ("slug"), CONSTRAINT "PK_84b79dacb8cfb7059f96bf6c454" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_aspects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_aspects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_aspects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_aspects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_aspects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_aspects"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_aspects"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_aspects"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspects" IS 'A grammatical aspect: how an action unfolds over time'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_combination_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "rank" bigint NOT NULL, "text" text NOT NULL, "combination_id" uuid NOT NULL, CONSTRAINT "PK_dde433b846fa3741eb4067dd3fc" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_combination_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combination_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_combination_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_combination_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_combination_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_combination_examples"."rank" IS 'The example''s 1-based rank among its parent''s examples'; COMMENT ON COLUMN "grammatical_combination_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_combination_examples"."combination_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_6d3c2b104861777f7e0bec0ae9" ON "grammatical_combination_examples"  ("combination_id", "rank") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combination_examples" IS 'A usage example of a grammatical combination'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_combinations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(16) NOT NULL, "note" text NOT NULL, "aspect_id" uuid, "deixis_id" uuid, "form_id" uuid, "mood_id" uuid, "number_id" uuid, "person_id" uuid, "polarity_id" uuid, "tense_id" uuid, "voice_id" uuid, CONSTRAINT "UQ_4904d6eb9d52fb6957addc503ce" UNIQUE NULLS NOT DISTINCT ("aspect_id", "deixis_id", "form_id", "mood_id", "number_id", "person_id", "polarity_id", "tense_id", "voice_id"), CONSTRAINT "PK_1036cf8e3d578bb45413f4bd1d9" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_combinations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_combinations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_combinations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_combinations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_combinations"."emoji" IS 'The emoji that prefixes the derived name'; COMMENT ON COLUMN "grammatical_combinations"."note" IS 'What this grammar asserts, in a sentence'; COMMENT ON COLUMN "grammatical_combinations"."aspect_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."deixis_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."form_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."mood_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."number_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."person_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."tense_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."voice_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combinations" IS 'An affirmation grammar: one value, or none, on each axis'`,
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
      `CREATE TABLE "grammatical_deixis" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_af223974bcd54194a326d63ca02" UNIQUE ("name"), CONSTRAINT "UQ_7ad364637fc2cbb871c6eb98d86" UNIQUE ("slug"), CONSTRAINT "PK_5a00c963be420d692b37bba3a82" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_deixis"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_deixis"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_deixis"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_deixis"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_deixis"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_deixis"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_deixis"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_deixis"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_forms" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_7c823caf4c45404f4cab138b8b8" UNIQUE ("name"), CONSTRAINT "UQ_688e3f3f8623efd945c6fefcb06" UNIQUE ("slug"), CONSTRAINT "PK_e60cce7b0678f4d81883531012f" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_forms"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_forms"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_forms"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_forms"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_forms"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_forms"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_forms"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_forms"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_moods" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_0711b72be251425671a8e759127" UNIQUE ("name"), CONSTRAINT "UQ_f13c5fb10de0ab3474e9695324a" UNIQUE ("slug"), CONSTRAINT "PK_d63bce103321eab71125c01cf91" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_moods"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_moods"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_moods"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_moods"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_moods"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_moods"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_moods"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_moods"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_numbers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_7402b60db7deadd305a00ba4b01" UNIQUE ("name"), CONSTRAINT "UQ_2a1c706774f0cb84c0501901c27" UNIQUE ("slug"), CONSTRAINT "PK_6530a8f940c42e1485d510eb69d" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_numbers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_numbers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_numbers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_numbers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_numbers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_numbers"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_numbers"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_numbers"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_persons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_c46fc848fa9ff2e8dc7c51e120e" UNIQUE ("name"), CONSTRAINT "UQ_8520bd2dca36a9ab357038cf10e" UNIQUE ("slug"), CONSTRAINT "PK_9416e640b3d6ffed01450aaca70" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_persons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_persons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_persons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_persons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_persons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_persons"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_persons"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_persons"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_polarities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_d5d360a48fb269ba9fcf312462e" UNIQUE ("name"), CONSTRAINT "UQ_62723f3bb66e75569cf69e1c9b9" UNIQUE ("slug"), CONSTRAINT "PK_249169c8cce52bbdc9f98e2de93" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_polarities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_polarities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_polarities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_polarities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_polarities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_polarities"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_polarities"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_polarities"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_tenses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_54054cf34a0639e2a03079bca1d" UNIQUE ("name"), CONSTRAINT "UQ_3a08ce16c7601fde0e0c63c86cf" UNIQUE ("slug"), CONSTRAINT "PK_eee154f91b7781760d78d71f022" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_tenses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_tenses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_tenses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_tenses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_tenses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_tenses"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_tenses"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_tenses"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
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
      `CREATE TABLE "grammatical_voices" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(32) NOT NULL, "note" text NOT NULL, "slug" character varying(32) NOT NULL, CONSTRAINT "UQ_55a0155a76a3a4523e30081dd83" UNIQUE ("name"), CONSTRAINT "UQ_14cf1f88b6f4bc81195548625a0" UNIQUE ("slug"), CONSTRAINT "PK_ade64e04db8d9c7547ce3676613" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_voices"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_voices"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_voices"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_voices"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_voices"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_voices"."name" IS 'The value''s display name, in Title Case (e.g. ''Indicative'')'; COMMENT ON COLUMN "grammatical_voices"."note" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_voices"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''indicative'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voices" IS 'A grammatical voice: the relationship between subject and verb action'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_fingers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_760ced991fb72a8e90435d56ad6" UNIQUE ("name"), CONSTRAINT "UQ_6004bdfe2528f19143269cb9bcf" UNIQUE ("slug"), CONSTRAINT "PK_c7f4110f745e66b6d2ba8d0c5e4" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_fingers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_fingers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_fingers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_fingers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_fingers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_fingers"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "hand_fingers"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "hand_fingers"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "hand_fingers"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_fingers" IS 'A finger of the hand'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_phalanxes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "subject_id" uuid NOT NULL, "finger_id" uuid NOT NULL, CONSTRAINT "hand_phalanx_finger_position" UNIQUE ("finger_id", "position"), CONSTRAINT "REL_22fa4e97596f6603f4c2472749" UNIQUE ("subject_id"), CONSTRAINT "hand_phalanx_position_range" CHECK ("position" BETWEEN 1 AND 3), CONSTRAINT "PK_02bdd3dc4a204b20cb8f2626558" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_phalanxes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_phalanxes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_phalanxes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_phalanxes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_phalanxes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_phalanxes"."position" IS 'Which phalanx of the finger this is, 1 to 3 (First, Second, Third)'; COMMENT ON COLUMN "hand_phalanxes"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_phalanxes"."finger_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_phalanxes" IS 'The typed row of a hand phalanx subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hand_regions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "finger_id" uuid, "planet_id" uuid, CONSTRAINT "hand_region_planet" UNIQUE ("planet_id"), CONSTRAINT "hand_region_finger" UNIQUE ("finger_id"), CONSTRAINT "REL_c15fec7941b113ad5895b4668e" UNIQUE ("subject_id"), CONSTRAINT "PK_2c44b71b62894f2b96f5aeb18d5" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_regions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_regions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_regions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_regions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_regions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_regions"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_regions"."finger_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_regions"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hand_regions" IS 'The typed row of a hand region subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "palm_lines" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_321a89ffa27ca7c3788cac6c90" UNIQUE ("subject_id"), CONSTRAINT "PK_c4449d4dd111244eecaf214d15f" PRIMARY KEY ("id")); COMMENT ON COLUMN "palm_lines"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "palm_lines"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "palm_lines"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "palm_lines"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "palm_lines"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "palm_lines"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "palm_lines" IS 'The typed row of a palm line subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "chakras" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "petals" bigint NOT NULL, "syllable" character varying(16), "subject_id" uuid NOT NULL, "color_id" uuid NOT NULL, "element_id" uuid NOT NULL, "solfeggio_id" uuid NOT NULL, CONSTRAINT "REL_5360d38e849253e91d47c00a9b" UNIQUE ("subject_id"), CONSTRAINT "chakra_petals_positive" CHECK ("petals" > 0), CONSTRAINT "PK_b54f803c4fd1a838b87e51ff244" PRIMARY KEY ("id")); COMMENT ON COLUMN "chakras"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "chakras"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "chakras"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "chakras"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "chakras"."petals" IS 'The number of petals of the chakra''s lotus'; COMMENT ON COLUMN "chakras"."syllable" IS 'The seed syllable (bija), null for the Crown, which has none'; COMMENT ON COLUMN "chakras"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."solfeggio_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "chakras" IS 'The typed row of a chakra subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hebrew_letter_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, "governs" character varying(16) NOT NULL, CONSTRAINT "UQ_0b8da523c060001bcdcd5aac9b0" UNIQUE ("name"), CONSTRAINT "UQ_994a40cdcc6291bde46f07a31ad" UNIQUE ("slug"), CONSTRAINT "hebrew_letter_class_id_governs" UNIQUE ("id", "governs"), CONSTRAINT "hebrew_letter_class_governs_kind" CHECK ("governs" IN ('element', 'planet', 'sign')), CONSTRAINT "PK_5f3af63a575f05c1d2d74a7b5cc" PRIMARY KEY ("id")); COMMENT ON COLUMN "hebrew_letter_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letter_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hebrew_letter_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hebrew_letter_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "hebrew_letter_classes"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "hebrew_letter_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "hebrew_letter_classes"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'; COMMENT ON COLUMN "hebrew_letter_classes"."governs" IS 'What the class''s letters govern: an element, a planet or a sign'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hebrew_letter_classes" IS 'A class of Hebrew letter and what its letters govern'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hebrew_letters" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "governs" character varying(16) NOT NULL, "path_number" bigint NOT NULL, "subject_id" uuid NOT NULL, "element_id" uuid, "first_sefirah_id" uuid NOT NULL, "class_id" uuid NOT NULL, "planet_id" uuid, "second_sefirah_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "UQ_2d1f7eac09d011c22ef9f29515f" UNIQUE ("path_number"), CONSTRAINT "hebrew_letter_path_ends" UNIQUE ("first_sefirah_id", "second_sefirah_id"), CONSTRAINT "REL_b938a90d75812fb164825330ab" UNIQUE ("subject_id"), CONSTRAINT "hebrew_letter_path_ends_differ" CHECK ("first_sefirah_id" <> "second_sefirah_id"), CONSTRAINT "hebrew_letter_path_number_range" CHECK ("path_number" BETWEEN 11 AND 32), CONSTRAINT "hebrew_letter_governed_link" CHECK (("governs" = 'element' AND "element_id" IS NOT NULL AND "planet_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'planet' AND "planet_id" IS NOT NULL AND "element_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'sign' AND "sign_id" IS NOT NULL AND "element_id" IS NULL AND "planet_id" IS NULL)), CONSTRAINT "PK_3a0815b3fe64ba9b36dea2794b3" PRIMARY KEY ("id")); COMMENT ON COLUMN "hebrew_letters"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hebrew_letters"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hebrew_letters"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hebrew_letters"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hebrew_letters"."governs" IS 'What the letter governs, copied from its class by the composite key'; COMMENT ON COLUMN "hebrew_letters"."path_number" IS 'The number of the letter''s path on the Tree of Life, 11 to 32'; COMMENT ON COLUMN "hebrew_letters"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."first_sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."class_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."second_sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letters"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "hebrew_letters" IS 'The typed row of a Hebrew letter subject, one path of the Tree'`,
    );
    await queryRunner.query(
      `CREATE TABLE "rune_aetts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_80f1fbdb3a82ef84a50c4e85500" UNIQUE ("name"), CONSTRAINT "UQ_61cf889a3f1505c9679333deb34" UNIQUE ("slug"), CONSTRAINT "PK_1149b8a247911b86cd74a6dc16e" PRIMARY KEY ("id")); COMMENT ON COLUMN "rune_aetts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "rune_aetts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "rune_aetts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "rune_aetts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "rune_aetts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "rune_aetts"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "rune_aetts"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "rune_aetts"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."name" IS 'The value''s display name, in Title Case (e.g. ''Spring'')'; COMMENT ON COLUMN "rune_aetts"."slug" IS 'The value''s identifier, lower kebab case (e.g. ''spring'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "rune_aetts" IS 'An aett of the Elder Futhark'`,
    );
    await queryRunner.query(
      `CREATE TABLE "runes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "letter" character varying(8) NOT NULL, "subject_id" uuid NOT NULL, "aett_id" uuid NOT NULL, CONSTRAINT "REL_c2a42a785f1759698d2cee8bb2" UNIQUE ("subject_id"), CONSTRAINT "PK_fe63e14803e457fb720373abfa8" PRIMARY KEY ("id")); COMMENT ON COLUMN "runes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "runes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "runes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "runes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "runes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "runes"."letter" IS 'The Latin transliteration of the rune (e.g. ''Th'')'; COMMENT ON COLUMN "runes"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "runes"."aett_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "runes" IS 'The typed row of a rune subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "sefirahs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "hebrew_name" character varying(16) NOT NULL, "latin_name" character varying(32) NOT NULL, "subject_id" uuid NOT NULL, "chakra_id" uuid NOT NULL, "color_id" uuid NOT NULL, "world_id" uuid NOT NULL, CONSTRAINT "REL_32340e54999266e5a509d71587" UNIQUE ("subject_id"), CONSTRAINT "PK_8cc4c18ac5d5e2fb000014e244d" PRIMARY KEY ("id")); COMMENT ON COLUMN "sefirahs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "sefirahs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "sefirahs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "sefirahs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "sefirahs"."hebrew_name" IS 'The Sefirah''s name in Hebrew letters'; COMMENT ON COLUMN "sefirahs"."latin_name" IS 'The Sefirah''s Latin name (e.g. ''Corona'')'; COMMENT ON COLUMN "sefirahs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "sefirahs"."world_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "sefirahs" IS 'The typed row of a Sefirah subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "solfeggios" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "interval_emoji" character varying(32) NOT NULL, "interval_name" character varying(32) NOT NULL, "mode_name" character varying(32) NOT NULL, "pitch" character varying(8) NOT NULL, "ratio_denominator" bigint NOT NULL, "ratio_numerator" bigint NOT NULL, "tonal_function" character varying(32) NOT NULL, "subject_id" uuid NOT NULL, CONSTRAINT "REL_260eb41a6debfaaa6ce21e6939" UNIQUE ("subject_id"), CONSTRAINT "solfeggio_ratio_positive" CHECK ("ratio_numerator" > 0 AND "ratio_denominator" > 0), CONSTRAINT "PK_d9f0498305bbc9e15f5460b80bf" PRIMARY KEY ("id")); COMMENT ON COLUMN "solfeggios"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "solfeggios"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "solfeggios"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "solfeggios"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "solfeggios"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "solfeggios"."interval_emoji" IS 'The emoji of the interval above the tonic'; COMMENT ON COLUMN "solfeggios"."interval_name" IS 'The interval above the tonic (e.g. ''Major 2nd'')'; COMMENT ON COLUMN "solfeggios"."mode_name" IS 'The mode that starts on this tone (e.g. ''Dorian'')'; COMMENT ON COLUMN "solfeggios"."pitch" IS 'The pitch class in the key of C (e.g. ''D'')'; COMMENT ON COLUMN "solfeggios"."ratio_denominator" IS 'The denominator of the frequency ratio to the tonic'; COMMENT ON COLUMN "solfeggios"."ratio_numerator" IS 'The numerator of the frequency ratio to the tonic'; COMMENT ON COLUMN "solfeggios"."tonal_function" IS 'The tone''s function in the scale (e.g. ''Dominant'')'; COMMENT ON COLUMN "solfeggios"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "solfeggios" IS 'The typed row of a Solfeggio subject, which is a tone'`,
    );
    await queryRunner.query(
      `CREATE TABLE "subject_categories" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(64) NOT NULL, "slug" character varying(64) NOT NULL, CONSTRAINT "UQ_c270cd6ec06c28a9eaa5b3cdc92" UNIQUE ("name"), CONSTRAINT "UQ_326b510d0233b6432b4ad65a2d8" UNIQUE ("slug"), CONSTRAINT "PK_011f23d1efc23600e57d0779636" PRIMARY KEY ("id")); COMMENT ON COLUMN "subject_categories"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "subject_categories"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "subject_categories"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "subject_categories"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "subject_categories"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "subject_categories"."name" IS 'The category''s display name, in Title Case (e.g. ''Tarot Card'')'; COMMENT ON COLUMN "subject_categories"."slug" IS 'The category''s identifier, lower kebab case (e.g. ''tarot-card'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "subject_categories" IS 'A category of subjects'`,
    );
    await queryRunner.query(
      `CREATE TABLE "subjects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(128) NOT NULL, "rank" bigint NOT NULL, "slug" character varying(128) NOT NULL, "category_id" uuid NOT NULL, CONSTRAINT "subject_category_rank" UNIQUE ("category_id", "rank") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "PK_1a023685ac2b051b4e557b0b280" PRIMARY KEY ("id")); COMMENT ON COLUMN "subjects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "subjects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "subjects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "subjects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "subjects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "subjects"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "subjects"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "subjects"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "subjects"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "subjects"."name" IS 'The subject''s display name, in Title Case (e.g. ''The Fool'')'; COMMENT ON COLUMN "subjects"."rank" IS 'The subject''s rank within its category'; COMMENT ON COLUMN "subjects"."slug" IS 'The subject''s identifier, lower kebab case (e.g. ''the-fool'')'; COMMENT ON COLUMN "subjects"."category_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_bdb61ee585f683e3e6e57ef00b" ON "subjects"  ("category_id", "name") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4d2d9d6792bc8fe0bf8d9f84aa" ON "subjects"  ("category_id", "slug") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "subjects" IS 'A subject an affirmation can be about'`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" ADD CONSTRAINT "FK_8d0e56092339bb1df11fce3ebc0" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" ADD CONSTRAINT "FK_e957d28a52161550ae8d1ecb25a" FOREIGN KEY ("aspect_class_id") REFERENCES "aspect_classes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_asteroids" ADD CONSTRAINT "FK_4e3ff5e2c60df24be38b0c8dd04" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_houses" ADD CONSTRAINT "FK_af8b419f493415442d297d0a6f2" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_nodes" ADD CONSTRAINT "FK_7835192e2a7fd0d562cd67c14b6" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" ADD CONSTRAINT "FK_9e133060c93759c39cd77e9ca3d" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" ADD CONSTRAINT "FK_f3918cf355f1581a05c546b8038" FOREIGN KEY ("metal_id") REFERENCES "metals"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_bc74a8a1b6bd8081b0e49f309fd" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "modalities" ADD CONSTRAINT "FK_8670f65054018b339e61af6c1a0" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "polarities" ADD CONSTRAINT "FK_aa6800233516fb3fc9731414c4b" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" ADD CONSTRAINT "FK_96ffd48fd1e1e32829095be6a56" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" ADD CONSTRAINT "FK_3633a96d5b73771f1caaaab5d71" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "body_regions" ADD CONSTRAINT "FK_0eefaceb30cabc7eb2ef3cc237c" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "decans" ADD CONSTRAINT "FK_76da89ef84ff656616020bff67d" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "decans" ADD CONSTRAINT "FK_20b8cf5fff318be244258bdb252" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_175ae156d92d5cd422b011a3d79" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_314e9ce879ea0b9f9061644ff42" FOREIGN KEY ("asteroid_id") REFERENCES "astrology_asteroids"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_d6fac1b97ef8417cb2e32b35117" FOREIGN KEY ("card_rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_5c142af7e7810bfb17bf693d5fa" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_62b0bf861471cc4847921cdfd4b" FOREIGN KEY ("chakra_id") REFERENCES "chakras"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_3a2a38bc7a6b5342f129d6190eb" FOREIGN KEY ("decan_id") REFERENCES "decans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_00f31040cd906765382319e91ae" FOREIGN KEY ("card_rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_5a05d9a64fc4d05801517995148" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4" FOREIGN KEY ("suit_id") REFERENCES "card_suits"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" ADD CONSTRAINT "FK_0bdfbbd2b5e3bf086cdfc544726" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" ADD CONSTRAINT "FK_aec693c25b18a95fc2f98bdfc1e" FOREIGN KEY ("sphere_id") REFERENCES "choir_spheres"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sins" ADD CONSTRAINT "FK_16a81950465011de2aa7171f95e" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sins" ADD CONSTRAINT "FK_f82d3067aff0815b5134e524604" FOREIGN KEY ("virtue_id") REFERENCES "virtues"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "virtues" ADD CONSTRAINT "FK_debd92fd5b2af68d01a218cbd7b" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
    await queryRunner.query(
      `ALTER TABLE "affirmations" ADD CONSTRAINT "FK_9ac811f83abcc1497b7942061e5" FOREIGN KEY ("grammatical_combination_id") REFERENCES "grammatical_combinations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" ADD CONSTRAINT "FK_a08a1792fd8654ee9d0ada57cb5" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_aspect_examples" ADD CONSTRAINT "FK_010ec5b1b2318bcf1640ccaaf26" FOREIGN KEY ("aspect_id") REFERENCES "grammatical_aspects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combination_examples" ADD CONSTRAINT "FK_135f12b6dd8d89c21a7b1fe689d" FOREIGN KEY ("combination_id") REFERENCES "grammatical_combinations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_0ae921ed457ce8341a107e14869" FOREIGN KEY ("aspect_id") REFERENCES "grammatical_aspects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_c9496429e1df92377172a6c25aa" FOREIGN KEY ("deixis_id") REFERENCES "grammatical_deixis"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_3e4bf95d5cc43252e18249a5d31" FOREIGN KEY ("form_id") REFERENCES "grammatical_forms"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_1747c125f5d1cbeaf43a5788300" FOREIGN KEY ("mood_id") REFERENCES "grammatical_moods"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_7e1c2a21305506870b4262f1ffa" FOREIGN KEY ("number_id") REFERENCES "grammatical_numbers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_b86094938f6837706c01cf98dfc" FOREIGN KEY ("person_id") REFERENCES "grammatical_persons"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_df72a93fcdfc745182b95e3358f" FOREIGN KEY ("polarity_id") REFERENCES "grammatical_polarities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_e7d6ca3cbc5e97296ea3e861064" FOREIGN KEY ("tense_id") REFERENCES "grammatical_tenses"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" ADD CONSTRAINT "FK_2fe3b5f727c70999d807392996b" FOREIGN KEY ("voice_id") REFERENCES "grammatical_voices"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "hand_phalanxes" ADD CONSTRAINT "FK_22fa4e97596f6603f4c24727491" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" ADD CONSTRAINT "FK_ded7577fe9c2b022b48bccd0572" FOREIGN KEY ("finger_id") REFERENCES "hand_fingers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" ADD CONSTRAINT "FK_c15fec7941b113ad5895b4668ed" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" ADD CONSTRAINT "FK_340ed7a4c6df53ef7d4bb713448" FOREIGN KEY ("finger_id") REFERENCES "hand_fingers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" ADD CONSTRAINT "FK_3668e9f77ae52f74093a385d823" FOREIGN KEY ("planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "palm_lines" ADD CONSTRAINT "FK_321a89ffa27ca7c3788cac6c90b" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "chakras" ADD CONSTRAINT "FK_5360d38e849253e91d47c00a9b8" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "hebrew_letters" ADD CONSTRAINT "FK_b938a90d75812fb164825330ab7" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "runes" ADD CONSTRAINT "FK_c2a42a785f1759698d2cee8bb22" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "runes" ADD CONSTRAINT "FK_0d41e267b90cbd52f98b7d0558c" FOREIGN KEY ("aett_id") REFERENCES "rune_aetts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sefirahs" ADD CONSTRAINT "FK_32340e54999266e5a509d71587d" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "solfeggios" ADD CONSTRAINT "FK_260eb41a6debfaaa6ce21e6939f" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
    await queryRunner.query(
      `ALTER TABLE "solfeggios" DROP CONSTRAINT "FK_260eb41a6debfaaa6ce21e6939f"`,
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
      `ALTER TABLE "sefirahs" DROP CONSTRAINT "FK_32340e54999266e5a509d71587d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "runes" DROP CONSTRAINT "FK_0d41e267b90cbd52f98b7d0558c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "runes" DROP CONSTRAINT "FK_c2a42a785f1759698d2cee8bb22"`,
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
      `ALTER TABLE "hebrew_letters" DROP CONSTRAINT "FK_b938a90d75812fb164825330ab7"`,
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
      `ALTER TABLE "chakras" DROP CONSTRAINT "FK_5360d38e849253e91d47c00a9b8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "palm_lines" DROP CONSTRAINT "FK_321a89ffa27ca7c3788cac6c90b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" DROP CONSTRAINT "FK_3668e9f77ae52f74093a385d823"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" DROP CONSTRAINT "FK_340ed7a4c6df53ef7d4bb713448"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_regions" DROP CONSTRAINT "FK_c15fec7941b113ad5895b4668ed"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" DROP CONSTRAINT "FK_ded7577fe9c2b022b48bccd0572"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hand_phalanxes" DROP CONSTRAINT "FK_22fa4e97596f6603f4c24727491"`,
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
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_2fe3b5f727c70999d807392996b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_e7d6ca3cbc5e97296ea3e861064"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_df72a93fcdfc745182b95e3358f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_b86094938f6837706c01cf98dfc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_7e1c2a21305506870b4262f1ffa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_1747c125f5d1cbeaf43a5788300"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_3e4bf95d5cc43252e18249a5d31"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_c9496429e1df92377172a6c25aa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combinations" DROP CONSTRAINT "FK_0ae921ed457ce8341a107e14869"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_combination_examples" DROP CONSTRAINT "FK_135f12b6dd8d89c21a7b1fe689d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grammatical_aspect_examples" DROP CONSTRAINT "FK_010ec5b1b2318bcf1640ccaaf26"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" DROP CONSTRAINT "FK_a08a1792fd8654ee9d0ada57cb5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" DROP CONSTRAINT "FK_9ac811f83abcc1497b7942061e5"`,
    );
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
      `ALTER TABLE "virtues" DROP CONSTRAINT "FK_debd92fd5b2af68d01a218cbd7b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sins" DROP CONSTRAINT "FK_f82d3067aff0815b5134e524604"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sins" DROP CONSTRAINT "FK_16a81950465011de2aa7171f95e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" DROP CONSTRAINT "FK_aec693c25b18a95fc2f98bdfc1e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "angelic_choirs" DROP CONSTRAINT "FK_0bdfbbd2b5e3bf086cdfc544726"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_5a05d9a64fc4d05801517995148"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_00f31040cd906765382319e91ae"`,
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
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_3a2a38bc7a6b5342f129d6190eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_62b0bf861471cc4847921cdfd4b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_5c142af7e7810bfb17bf693d5fa"`,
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
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_d6fac1b97ef8417cb2e32b35117"`,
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
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_314e9ce879ea0b9f9061644ff42"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_175ae156d92d5cd422b011a3d79"`,
    );
    await queryRunner.query(
      `ALTER TABLE "decans" DROP CONSTRAINT "FK_20b8cf5fff318be244258bdb252"`,
    );
    await queryRunner.query(
      `ALTER TABLE "decans" DROP CONSTRAINT "FK_76da89ef84ff656616020bff67d"`,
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
      `ALTER TABLE "body_regions" DROP CONSTRAINT "FK_0eefaceb30cabc7eb2ef3cc237c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" DROP CONSTRAINT "FK_3633a96d5b73771f1caaaab5d71"`,
    );
    await queryRunner.query(
      `ALTER TABLE "weekdays" DROP CONSTRAINT "FK_96ffd48fd1e1e32829095be6a56"`,
    );
    await queryRunner.query(
      `ALTER TABLE "polarities" DROP CONSTRAINT "FK_aa6800233516fb3fc9731414c4b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "modalities" DROP CONSTRAINT "FK_8670f65054018b339e61af6c1a0"`,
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
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_bc74a8a1b6bd8081b0e49f309fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" DROP CONSTRAINT "FK_f3918cf355f1581a05c546b8038"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_planets" DROP CONSTRAINT "FK_9e133060c93759c39cd77e9ca3d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_nodes" DROP CONSTRAINT "FK_7835192e2a7fd0d562cd67c14b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_houses" DROP CONSTRAINT "FK_af8b419f493415442d297d0a6f2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_asteroids" DROP CONSTRAINT "FK_4e3ff5e2c60df24be38b0c8dd04"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" DROP CONSTRAINT "FK_e957d28a52161550ae8d1ecb25a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_aspects" DROP CONSTRAINT "FK_8d0e56092339bb1df11fce3ebc0"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "subjects" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_4d2d9d6792bc8fe0bf8d9f84aa"`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_bdb61ee585f683e3e6e57ef00b"`,
    );
    await queryRunner.query(`DROP TABLE "subjects"`);
    await queryRunner.query(`COMMENT ON TABLE "subject_categories" IS NULL`);
    await queryRunner.query(`DROP TABLE "subject_categories"`);
    await queryRunner.query(`COMMENT ON TABLE "solfeggios" IS NULL`);
    await queryRunner.query(`DROP TABLE "solfeggios"`);
    await queryRunner.query(`COMMENT ON TABLE "sefirahs" IS NULL`);
    await queryRunner.query(`DROP TABLE "sefirahs"`);
    await queryRunner.query(`COMMENT ON TABLE "runes" IS NULL`);
    await queryRunner.query(`DROP TABLE "runes"`);
    await queryRunner.query(`COMMENT ON TABLE "rune_aetts" IS NULL`);
    await queryRunner.query(`DROP TABLE "rune_aetts"`);
    await queryRunner.query(`COMMENT ON TABLE "hebrew_letters" IS NULL`);
    await queryRunner.query(`DROP TABLE "hebrew_letters"`);
    await queryRunner.query(`COMMENT ON TABLE "hebrew_letter_classes" IS NULL`);
    await queryRunner.query(`DROP TABLE "hebrew_letter_classes"`);
    await queryRunner.query(`COMMENT ON TABLE "chakras" IS NULL`);
    await queryRunner.query(`DROP TABLE "chakras"`);
    await queryRunner.query(`COMMENT ON TABLE "palm_lines" IS NULL`);
    await queryRunner.query(`DROP TABLE "palm_lines"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_regions" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_regions"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_phalanxes" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_phalanxes"`);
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
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combinations" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_combinations"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combination_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_6d3c2b104861777f7e0bec0ae9"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_combination_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_aspects" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_aspects"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspect_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_63c3f19cb6c2cebd3437e1f6a3"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_aspect_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "affirmations" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_a08a1792fd8654ee9d0ada57cb"`,
    );
    await queryRunner.query(`DROP TABLE "affirmations"`);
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
    await queryRunner.query(`COMMENT ON TABLE "choir_spheres" IS NULL`);
    await queryRunner.query(`DROP TABLE "choir_spheres"`);
    await queryRunner.query(`COMMENT ON TABLE "angelic_choirs" IS NULL`);
    await queryRunner.query(`DROP TABLE "angelic_choirs"`);
    await queryRunner.query(`COMMENT ON TABLE "tarot_cards" IS NULL`);
    await queryRunner.query(`DROP TABLE "tarot_cards"`);
    await queryRunner.query(`COMMENT ON TABLE "playing_card_suits" IS NULL`);
    await queryRunner.query(`DROP TABLE "playing_card_suits"`);
    await queryRunner.query(`COMMENT ON TABLE "lenormand_cards" IS NULL`);
    await queryRunner.query(`DROP TABLE "lenormand_cards"`);
    await queryRunner.query(`COMMENT ON TABLE "decans" IS NULL`);
    await queryRunner.query(`DROP TABLE "decans"`);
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
