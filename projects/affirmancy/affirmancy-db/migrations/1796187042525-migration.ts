import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the nine grammatical axis tables and their example tables, then the
 * grammar combinations that choose among the axes. The combination constraint
 * is edited by hand to `NULLS NOT DISTINCT`, which TypeORM cannot declare, and the
 * timeouts squawk requires are added.
 */
export class Migration1796187042525 implements MigrationInterface {
  name = "Migration1796187042525";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "grammatical_aspects" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_32408eb4146e49572e53c68a206" UNIQUE ("name"), CONSTRAINT "PK_84b79dacb8cfb7059f96bf6c454" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_aspects"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_aspects"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_aspects"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_aspects"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_aspects"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_aspects"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_aspects"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspects" IS 'A grammatical aspect: how an action unfolds over time'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_aspect_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "aspect_id" uuid NOT NULL, CONSTRAINT "PK_ed28d3321a70c43d3a07c4606b1" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_aspect_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_aspect_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_aspect_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_aspect_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_aspect_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_aspect_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_aspect_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_aspect_examples"."aspect_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_d0fdf9ddbb86d702875f2949f5" ON "grammatical_aspect_examples"  ("aspect_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspect_examples" IS 'A usage example of a grammatical aspect'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_deixis" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_af223974bcd54194a326d63ca02" UNIQUE ("name"), CONSTRAINT "PK_5a00c963be420d692b37bba3a82" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_deixis"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_deixis"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_deixis"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_deixis"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_deixis"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_deixis"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_deixis"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis" IS 'A grammatical deixis: the distance the statement points across'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_deixis_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "deixis_id" uuid NOT NULL, CONSTRAINT "PK_d4d5276d358f7360c5ad5b7eb2b" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_deixis_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_deixis_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_deixis_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_deixis_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_deixis_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_deixis_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_deixis_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_deixis_examples"."deixis_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4eae792264fec610f71c3d0a27" ON "grammatical_deixis_examples"  ("deixis_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis_examples" IS 'A usage example of a grammatical deixis'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_forms" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_7c823caf4c45404f4cab138b8b8" UNIQUE ("name"), CONSTRAINT "PK_e60cce7b0678f4d81883531012f" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_forms"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_forms"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_forms"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_forms"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_forms"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_forms"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_forms"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_forms" IS 'A grammatical form: the verb form the sentence is built on'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_form_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "form_id" uuid NOT NULL, CONSTRAINT "PK_eb7106892ede6f390ef4f0006f7" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_form_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_form_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_form_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_form_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_form_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_form_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_form_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_form_examples"."form_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_e530bc74fd308fbead76ee2ef2" ON "grammatical_form_examples"  ("form_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_form_examples" IS 'A usage example of a grammatical form'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_moods" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_0711b72be251425671a8e759127" UNIQUE ("name"), CONSTRAINT "PK_d63bce103321eab71125c01cf91" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_moods"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_moods"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_moods"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_moods"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_moods"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_moods"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_moods"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_moods" IS 'A grammatical mood: the speaker''s attitude toward the proposition'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_mood_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "mood_id" uuid NOT NULL, CONSTRAINT "PK_9fb8bade082562874aed1e51a43" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_mood_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_mood_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_mood_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_mood_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_mood_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_mood_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_mood_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_mood_examples"."mood_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_abff1841fa55ac39d76f89b757" ON "grammatical_mood_examples"  ("mood_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_mood_examples" IS 'A usage example of a grammatical mood'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_numbers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_7402b60db7deadd305a00ba4b01" UNIQUE ("name"), CONSTRAINT "PK_6530a8f940c42e1485d510eb69d" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_numbers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_numbers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_numbers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_numbers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_numbers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_numbers"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_numbers"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_numbers" IS 'A grammatical number: how many the subject is'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_number_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "number_id" uuid NOT NULL, CONSTRAINT "PK_7bedb678486bfb6f538c4e5c0a7" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_number_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_number_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_number_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_number_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_number_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_number_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_number_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_number_examples"."number_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_57c5162fa83c76c16b0eea1a97" ON "grammatical_number_examples"  ("number_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_number_examples" IS 'A usage example of a grammatical number'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_persons" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_c46fc848fa9ff2e8dc7c51e120e" UNIQUE ("name"), CONSTRAINT "PK_9416e640b3d6ffed01450aaca70" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_persons"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_persons"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_persons"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_persons"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_persons"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_persons"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_persons"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_persons" IS 'A grammatical person: who the subject is'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_person_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "person_id" uuid NOT NULL, CONSTRAINT "PK_642949a6b3f57724eb997ec00e5" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_person_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_person_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_person_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_person_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_person_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_person_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_person_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_person_examples"."person_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5ecdc9fac1186f51a224a8a64e" ON "grammatical_person_examples"  ("person_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_person_examples" IS 'A usage example of a grammatical person'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_polarities" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_d5d360a48fb269ba9fcf312462e" UNIQUE ("name"), CONSTRAINT "PK_249169c8cce52bbdc9f98e2de93" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_polarities"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_polarities"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_polarities"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_polarities"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_polarities"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_polarities"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_polarities"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarities" IS 'A grammatical polarity: whether the statement affirms or negates'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_polarity_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "polarity_id" uuid NOT NULL, CONSTRAINT "PK_22bd6844264acb6141582cc067c" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_polarity_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_polarity_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_polarity_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_polarity_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_polarity_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_polarity_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_polarity_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_polarity_examples"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4cbb364c4c7317773a463d9831" ON "grammatical_polarity_examples"  ("polarity_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarity_examples" IS 'A usage example of a grammatical polarity'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_tenses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_54054cf34a0639e2a03079bca1d" UNIQUE ("name"), CONSTRAINT "PK_eee154f91b7781760d78d71f022" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_tenses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_tenses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_tenses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_tenses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_tenses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_tenses"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_tenses"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tenses" IS 'A grammatical tense: the time an action or state is placed at'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_tense_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "tense_id" uuid NOT NULL, CONSTRAINT "PK_26009132c1258ca74222a1abe1c" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_tense_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_tense_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_tense_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_tense_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_tense_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_tense_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_tense_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_tense_examples"."tense_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_701dfa0727b63dd87bf83095ea" ON "grammatical_tense_examples"  ("tense_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tense_examples" IS 'A usage example of a grammatical tense'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_voices" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "name" character varying(32) NOT NULL, CONSTRAINT "UQ_55a0155a76a3a4523e30081dd83" UNIQUE ("name"), CONSTRAINT "PK_ade64e04db8d9c7547ce3676613" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_voices"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_voices"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_voices"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_voices"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_voices"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_voices"."description" IS 'The instruction given to the model when this value applies'; COMMENT ON COLUMN "grammatical_voices"."name" IS 'The value''s identifier, upper snake case (e.g. ''INDICATIVE'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voices" IS 'A grammatical voice: the relationship between subject and verb action'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_voice_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "voice_id" uuid NOT NULL, CONSTRAINT "PK_e8fa66002806a6dd72d5d957d43" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_voice_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_voice_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_voice_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_voice_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_voice_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_voice_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_voice_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_voice_examples"."voice_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_20c0a6fc45f865a7641a58a34e" ON "grammatical_voice_examples"  ("voice_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voice_examples" IS 'A usage example of a grammatical voice'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_combinations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "description" text NOT NULL, "emoji" character varying(16) NOT NULL, "aspect_id" uuid, "deixis_id" uuid, "form_id" uuid, "mood_id" uuid, "number_id" uuid, "person_id" uuid, "polarity_id" uuid, "tense_id" uuid, "voice_id" uuid, CONSTRAINT "UQ_4904d6eb9d52fb6957addc503ce" UNIQUE NULLS NOT DISTINCT ("aspect_id", "deixis_id", "form_id", "mood_id", "number_id", "person_id", "polarity_id", "tense_id", "voice_id"), CONSTRAINT "PK_1036cf8e3d578bb45413f4bd1d9" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_combinations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_combinations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_combinations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_combinations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_combinations"."description" IS 'What this grammar asserts, in a sentence'; COMMENT ON COLUMN "grammatical_combinations"."emoji" IS 'The emoji that prefixes the derived name'; COMMENT ON COLUMN "grammatical_combinations"."aspect_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."deixis_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."form_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."mood_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."number_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."person_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."tense_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combinations"."voice_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combinations" IS 'An affirmation grammar: one value, or none, on each axis'`,
    );
    await queryRunner.query(
      `CREATE TABLE "grammatical_combination_examples" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "combination_id" uuid NOT NULL, CONSTRAINT "PK_dde433b846fa3741eb4067dd3fc" PRIMARY KEY ("id")); COMMENT ON COLUMN "grammatical_combination_examples"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "grammatical_combination_examples"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "grammatical_combination_examples"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "grammatical_combination_examples"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "grammatical_combination_examples"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "grammatical_combination_examples"."position" IS 'The example''s 1-based place among its parent''s examples'; COMMENT ON COLUMN "grammatical_combination_examples"."text" IS 'The example sentence pattern, with {placeholders}'; COMMENT ON COLUMN "grammatical_combination_examples"."combination_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_9a65055318e59e6a1e94d2be96" ON "grammatical_combination_examples"  ("combination_id", "position") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combination_examples" IS 'A usage example of a grammatical combination'`,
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
      `ALTER TABLE "grammatical_combination_examples" ADD CONSTRAINT "FK_135f12b6dd8d89c21a7b1fe689d" FOREIGN KEY ("combination_id") REFERENCES "grammatical_combinations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "grammatical_combination_examples" DROP CONSTRAINT "FK_135f12b6dd8d89c21a7b1fe689d"`,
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
      `COMMENT ON TABLE "grammatical_combination_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_9a65055318e59e6a1e94d2be96"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_combination_examples"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_combinations" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_combinations"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_voice_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_20c0a6fc45f865a7641a58a34e"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_voice_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_voices" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_voices"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_tense_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_701dfa0727b63dd87bf83095ea"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_tense_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_tenses" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_tenses"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarity_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_4cbb364c4c7317773a463d9831"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_polarity_examples"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_polarities" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_polarities"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_person_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_5ecdc9fac1186f51a224a8a64e"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_person_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_persons" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_persons"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_number_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_57c5162fa83c76c16b0eea1a97"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_number_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_numbers" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_numbers"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_mood_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_abff1841fa55ac39d76f89b757"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_mood_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_moods" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_moods"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_form_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_e530bc74fd308fbead76ee2ef2"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_form_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_forms" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_forms"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_deixis_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_4eae792264fec610f71c3d0a27"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_deixis_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_deixis" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_deixis"`);
    await queryRunner.query(
      `COMMENT ON TABLE "grammatical_aspect_examples" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_d0fdf9ddbb86d702875f2949f5"`,
    );
    await queryRunner.query(`DROP TABLE "grammatical_aspect_examples"`);
    await queryRunner.query(`COMMENT ON TABLE "grammatical_aspects" IS NULL`);
    await queryRunner.query(`DROP TABLE "grammatical_aspects"`);
  }
}
