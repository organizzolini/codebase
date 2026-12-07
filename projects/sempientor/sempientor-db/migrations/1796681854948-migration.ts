import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates and drops the attested lexicon: words, their senses and their pronunciations. */
export class Migration1796681854948 implements MigrationInterface {
  name = "Migration1796681854948";

  /** Drops the foreign keys, tables and enum type in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "pronunciations" DROP CONSTRAINT "FK_f3397729ca138bc9c93293e866c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" DROP CONSTRAINT "FK_4a317df2b0e9059a2950978b6a5"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "pronunciations" IS NULL`);
    await queryRunner.query(`DROP TABLE "pronunciations"`);
    await queryRunner.query(`DROP TYPE "sempientor"."pronunciation_source"`);
    await queryRunner.query(`COMMENT ON TABLE "senses" IS NULL`);
    await queryRunner.query(`DROP TABLE "senses"`);
    await queryRunner.query(`COMMENT ON TABLE "words" IS NULL`);
    await queryRunner.query(`DROP TABLE "words"`);
  }

  /** Creates the words, senses and pronunciations tables, their keys and comments. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "words" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "etymology" text, "etymology_number" smallint NOT NULL DEFAULT '0', "hyphenation" text array, "language" text NOT NULL DEFAULT 'en', "lemma" text NOT NULL, "part_of_speech" text NOT NULL, CONSTRAINT "words_natural_key" UNIQUE ("language", "lemma", "part_of_speech", "etymology_number"), CONSTRAINT "PK_feaf97accb69a7f355fa6f58a3d" PRIMARY KEY ("id")); COMMENT ON COLUMN "words"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "words"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "words"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "words"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "words"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "words"."etymology" IS 'The etymology section of the entry, null when the source has none'; COMMENT ON COLUMN "words"."etymology_number" IS 'Which numbered etymology the entry sits under, 0 when unnumbered'; COMMENT ON COLUMN "words"."hyphenation" IS 'The syllable breaks of the lemma, null when the source has none'; COMMENT ON COLUMN "words"."language" IS 'The language code of the entry, such as en'; COMMENT ON COLUMN "words"."lemma" IS 'The headword as the dictionary spells it'; COMMENT ON COLUMN "words"."part_of_speech" IS 'The part of speech of the entry, such as noun or suffix'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "words" IS 'An attested dictionary entry: a lemma in a language with one part of speech and etymology'`,
    );
    await queryRunner.query(
      `CREATE TABLE "senses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "examples" text array NOT NULL DEFAULT '{}', "gloss" text NOT NULL, "position" smallint NOT NULL, "word_id" uuid NOT NULL, CONSTRAINT "senses_word_position" UNIQUE ("word_id", "position"), CONSTRAINT "PK_5866f38cb1bbcf913d3b6884680" PRIMARY KEY ("id")); COMMENT ON COLUMN "senses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "senses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "senses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "senses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "senses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "senses"."examples" IS 'Example sentences of the sense, empty when the source has none'; COMMENT ON COLUMN "senses"."gloss" IS 'The definition text of the sense'; COMMENT ON COLUMN "senses"."position" IS 'Zero-based place of the sense among its word''s senses'; COMMENT ON COLUMN "senses"."word_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "senses" IS 'One definition of an attested word, with its examples'`,
    );
    await queryRunner.query(
      `CREATE TYPE "sempientor"."pronunciation_source" AS ENUM('lexicon', 'pronunciation-dictionary')`,
    );
    await queryRunner.query(
      `CREATE TABLE "pronunciations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "accent" text NOT NULL DEFAULT '', "ipa" text NOT NULL, "source" "sempientor"."pronunciation_source" NOT NULL, "word_id" uuid NOT NULL, CONSTRAINT "pronunciations_word_source_accent_ipa" UNIQUE ("word_id", "source", "accent", "ipa"), CONSTRAINT "PK_fb90cb28dd8dcce6ee8d677d067" PRIMARY KEY ("id")); COMMENT ON COLUMN "pronunciations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "pronunciations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "pronunciations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "pronunciations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "pronunciations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "pronunciations"."accent" IS 'The accent the transcription is for, empty when the source names none'; COMMENT ON COLUMN "pronunciations"."ipa" IS 'The IPA transcription, as the source writes it'; COMMENT ON COLUMN "pronunciations"."source" IS 'Whether it came from the lexicon or a pronunciation-dictionary backfill'; COMMENT ON COLUMN "pronunciations"."word_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "pronunciations" IS 'One IPA transcription of a word, from the source or a backfill'`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" ADD CONSTRAINT "FK_4a317df2b0e9059a2950978b6a5" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "pronunciations" ADD CONSTRAINT "FK_f3397729ca138bc9c93293e866c" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
