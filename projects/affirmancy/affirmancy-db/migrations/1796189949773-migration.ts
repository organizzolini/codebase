import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the Solfeggio, chakra, Sefirah, Hebrew letter and rune tables and the
 * Hebrew letter class and rune aett lookups. The timeouts squawk requires are
 * added by hand.
 */

export class Migration1796189949773 implements MigrationInterface {
  name = "Migration1796189949773";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "chakras" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "petals" bigint NOT NULL, "syllable" character varying(16), "subject_id" uuid NOT NULL, "color_id" uuid NOT NULL, "element_id" uuid NOT NULL, "solfeggio_id" uuid NOT NULL, CONSTRAINT "REL_5360d38e849253e91d47c00a9b" UNIQUE ("subject_id"), CONSTRAINT "chakra_petals_positive" CHECK ("petals" > 0), CONSTRAINT "PK_b54f803c4fd1a838b87e51ff244" PRIMARY KEY ("id")); COMMENT ON COLUMN "chakras"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "chakras"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "chakras"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "chakras"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "chakras"."petals" IS 'The number of petals of the chakra''s lotus'; COMMENT ON COLUMN "chakras"."syllable" IS 'The seed syllable (bija), null for the Crown, which has none'; COMMENT ON COLUMN "chakras"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."color_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."element_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "chakras"."solfeggio_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "chakras" IS 'The typed row of a chakra subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "hebrew_letter_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, "governs" character varying(16) NOT NULL, CONSTRAINT "UQ_0b8da523c060001bcdcd5aac9b0" UNIQUE ("name"), CONSTRAINT "hebrew_letter_class_id_governs" UNIQUE ("id", "governs"), CONSTRAINT "hebrew_letter_class_governs_kind" CHECK ("governs" IN ('element', 'planet', 'sign')), CONSTRAINT "PK_5f3af63a575f05c1d2d74a7b5cc" PRIMARY KEY ("id")); COMMENT ON COLUMN "hebrew_letter_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hebrew_letter_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hebrew_letter_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hebrew_letter_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hebrew_letter_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "hebrew_letter_classes"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "hebrew_letter_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hebrew_letter_classes"."name" IS 'The value''s display name (e.g. ''Spring'')'; COMMENT ON COLUMN "hebrew_letter_classes"."governs" IS 'What the class''s letters govern: an element, a planet or a sign'`,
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
      `CREATE TABLE "rune_aetts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_80f1fbdb3a82ef84a50c4e85500" UNIQUE ("name"), CONSTRAINT "PK_1149b8a247911b86cd74a6dc16e" PRIMARY KEY ("id")); COMMENT ON COLUMN "rune_aetts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "rune_aetts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "rune_aetts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "rune_aetts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "rune_aetts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "rune_aetts"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "rune_aetts"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "rune_aetts"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "rune_aetts"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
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
  }
}
