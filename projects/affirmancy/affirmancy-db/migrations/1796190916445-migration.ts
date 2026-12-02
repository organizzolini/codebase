import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the tarot card and Lenormand card tables and the deck, suit,
 * playing-card suit, rank and decan lookups. The timeouts squawk requires are
 * added by hand.
 */

export class Migration1796190916445 implements MigrationInterface {
  name = "Migration1796190916445";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "card_decks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, CONSTRAINT "UQ_bcfe2d84b4ccb60327cf8ddd5e6" UNIQUE ("name"), CONSTRAINT "PK_7e412973b86944dab43f4686eb1" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_decks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_decks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_decks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_decks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_decks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_decks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_decks"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_decks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_decks"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "card_decks"."latin_name" IS 'The Latin name of the deck (e.g. ''Tarocus'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_decks" IS 'A deck of cards'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_ranks" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "numeral" character varying(8) NOT NULL, "sefirah_id" uuid NOT NULL, CONSTRAINT "UQ_7c917e0a1c7991c2a898397d43a" UNIQUE ("name"), CONSTRAINT "PK_0a18ce5111305db7e91005b037c" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_ranks"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_ranks"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_ranks"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_ranks"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_ranks"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_ranks"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_ranks"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_ranks"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_ranks"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "card_ranks"."latin_name" IS 'The Latin name of the rank (e.g. ''Duo'')'; COMMENT ON COLUMN "card_ranks"."numeral" IS 'The Roman numeral of the rank (e.g. ''XI'')'; COMMENT ON COLUMN "card_ranks"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_ranks" IS 'A card rank, with its Latin name, numeral and Sefirah'`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "element_id" uuid, CONSTRAINT "UQ_2dd9a586297ef2b9626dbdd1373" UNIQUE ("name"), CONSTRAINT "PK_8d949305b709ccf2cba04efcb40" PRIMARY KEY ("id")); COMMENT ON COLUMN "card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "card_suits"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "card_suits"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Eques'')'; COMMENT ON COLUMN "card_suits"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "card_suits" IS 'A tarot suit or the major arcana, with its element'`,
    );
    await queryRunner.query(
      `CREATE TABLE "decans" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "position" bigint NOT NULL, "planet_id" uuid NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "UQ_5ae76ae8a8c3fd7450ba11656cb" UNIQUE ("name"), CONSTRAINT "decan_sign_position" UNIQUE ("sign_id", "position"), CONSTRAINT "decan_position_range" CHECK ("position" BETWEEN 1 AND 3), CONSTRAINT "PK_1e56a7ccf9cffc7b6ec92ce3720" PRIMARY KEY ("id")); COMMENT ON COLUMN "decans"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "decans"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "decans"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "decans"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "decans"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "decans"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "decans"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "decans"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "decans"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "decans"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "decans"."position" IS 'Which third of the sign the decan is, 1 to 3'; COMMENT ON COLUMN "decans"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "decans"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "decans" IS 'A decan: a third of a zodiac sign and the planet that rules it'`,
    );
    await queryRunner.query(
      `CREATE TABLE "lenormand_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "asteroid_id" uuid, "chakra_id" uuid NOT NULL, "deck_id" uuid NOT NULL, "element_id" uuid NOT NULL, "modality_id" uuid NOT NULL, "planet_id" uuid, "playing_card_suit_id" uuid NOT NULL, "polarity_id" uuid NOT NULL, "rank_id" uuid NOT NULL, "sefirah_id" uuid NOT NULL, "sign_id" uuid, CONSTRAINT "REL_175ae156d92d5cd422b011a3d7" UNIQUE ("subject_id"), CONSTRAINT "lenormand_card_planet_or_asteroid" CHECK ("planet_id" IS NULL OR "asteroid_id" IS NULL), CONSTRAINT "PK_ff98fcc7d54a296a6a673db8454" PRIMARY KEY ("id")); COMMENT ON COLUMN "lenormand_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "lenormand_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "lenormand_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "lenormand_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "lenormand_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Eques'')'; COMMENT ON COLUMN "lenormand_cards"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."asteroid_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."playing_card_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sefirah_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lenormand_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "lenormand_cards" IS 'The typed row of a Lenormand card subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "playing_card_suits" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "latin_name" character varying(64) NOT NULL, "tarot_suit_id" uuid NOT NULL, CONSTRAINT "UQ_13ea97be7905ad3398f4edbbc09" UNIQUE ("name"), CONSTRAINT "PK_73ee30c4b79370d04c37a50abfd" PRIMARY KEY ("id")); COMMENT ON COLUMN "playing_card_suits"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "playing_card_suits"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "playing_card_suits"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "playing_card_suits"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "playing_card_suits"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "playing_card_suits"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "playing_card_suits"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "playing_card_suits"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "playing_card_suits"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "playing_card_suits"."latin_name" IS 'The Latin name of the suit (e.g. ''Corda'')'; COMMENT ON COLUMN "playing_card_suits"."tarot_suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "playing_card_suits" IS 'A playing-card suit and the tarot suit it maps to'`,
    );
    await queryRunner.query(
      `CREATE TABLE "tarot_cards" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "chakra_id" uuid NOT NULL, "deck_id" uuid NOT NULL, "decan_id" uuid, "element_id" uuid NOT NULL, "hebrew_letter_id" uuid, "modality_id" uuid NOT NULL, "planet_id" uuid, "polarity_id" uuid NOT NULL, "rank_id" uuid, "sign_id" uuid, "suit_id" uuid NOT NULL, CONSTRAINT "tarot_card_suit_rank" UNIQUE ("suit_id", "rank_id"), CONSTRAINT "tarot_card_hebrew_letter" UNIQUE ("hebrew_letter_id"), CONSTRAINT "tarot_card_decan" UNIQUE ("decan_id"), CONSTRAINT "REL_5c142af7e7810bfb17bf693d5f" UNIQUE ("subject_id"), CONSTRAINT "tarot_card_shape" CHECK (("rank_id" IS NULL AND "hebrew_letter_id" IS NOT NULL AND "decan_id" IS NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NOT NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NULL AND "sign_id" IS NOT NULL AND "planet_id" IS NOT NULL)), CONSTRAINT "PK_bc9998a7fa35b9926394a56beb2" PRIMARY KEY ("id")); COMMENT ON COLUMN "tarot_cards"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "tarot_cards"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "tarot_cards"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "tarot_cards"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "tarot_cards"."latin_name" IS 'The Latin name of the card (e.g. ''Magus'')'; COMMENT ON COLUMN "tarot_cards"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."chakra_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."deck_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."decan_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."hebrew_letter_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."rank_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tarot_cards"."suit_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "tarot_cards" IS 'The typed row of a tarot card subject'`,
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
      `ALTER TABLE "lenormand_cards" ADD CONSTRAINT "FK_9cc88ebd458ace38d90daca2013" FOREIGN KEY ("rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_2447dac81e63812c38623bcf0b5" FOREIGN KEY ("deck_id") REFERENCES "card_decks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_3a2a38bc7a6b5342f129d6190eb" FOREIGN KEY ("decan_id") REFERENCES "decans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_5c5f665acd77c68bf8e2b28ffbe" FOREIGN KEY ("rank_id") REFERENCES "card_ranks"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_5a05d9a64fc4d05801517995148" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" ADD CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4" FOREIGN KEY ("suit_id") REFERENCES "card_suits"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_3fad2f95daf2bcc45f48505dbc4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_5a05d9a64fc4d05801517995148"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_5c5f665acd77c68bf8e2b28ffbe"`,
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
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_3a2a38bc7a6b5342f129d6190eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tarot_cards" DROP CONSTRAINT "FK_2447dac81e63812c38623bcf0b5"`,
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
      `ALTER TABLE "lenormand_cards" DROP CONSTRAINT "FK_9cc88ebd458ace38d90daca2013"`,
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
  }
}
