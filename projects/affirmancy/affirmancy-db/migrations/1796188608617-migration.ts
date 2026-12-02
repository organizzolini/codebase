import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the astrology, modality, polarity and weekday tables, one typed row per
 * subject, with the aspect class lookup. The timeouts squawk requires are added by hand.
 */

export class Migration1796188608617 implements MigrationInterface {
  name = "Migration1796188608617";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "aspect_classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_084b81adb9fca72117c3d043a09" UNIQUE ("name"), CONSTRAINT "PK_8010555b6495416b2890e9929cf" PRIMARY KEY ("id")); COMMENT ON COLUMN "aspect_classes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "aspect_classes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "aspect_classes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "aspect_classes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "aspect_classes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "aspect_classes"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "aspect_classes"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "aspect_classes"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "aspect_classes"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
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
      `CREATE TABLE "astrology_planets" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, CONSTRAINT "REL_9e133060c93759c39cd77e9ca3" UNIQUE ("subject_id"), CONSTRAINT "PK_cf5e4bd0270c6052b7404b459df" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_planets"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_planets"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_planets"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_planets"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_planets"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_planets"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "astrology_planets" IS 'The typed row of an astrology planet subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "astrology_signs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "detriment_planet_id" uuid, "domicile_planet_id" uuid, "exaltation_planet_id" uuid, "fall_planet_id" uuid, "modality_id" uuid, "polarity_id" uuid, CONSTRAINT "REL_bc74a8a1b6bd8081b0e49f309f" UNIQUE ("subject_id"), CONSTRAINT "PK_42e47b3a6377c2551512c0fdc48" PRIMARY KEY ("id")); COMMENT ON COLUMN "astrology_signs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "astrology_signs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "astrology_signs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "astrology_signs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "astrology_signs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."detriment_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."domicile_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."exaltation_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."fall_planet_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."modality_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "astrology_signs"."polarity_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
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
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_bc74a8a1b6bd8081b0e49f309fd" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_bb724c22cab826fa8e9110ed145" FOREIGN KEY ("detriment_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" ADD CONSTRAINT "FK_1b6cda2145dc1e80eb69414d702" FOREIGN KEY ("domicile_planet_id") REFERENCES "astrology_planets"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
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
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_1b6cda2145dc1e80eb69414d702"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_bb724c22cab826fa8e9110ed145"`,
    );
    await queryRunner.query(
      `ALTER TABLE "astrology_signs" DROP CONSTRAINT "FK_bc74a8a1b6bd8081b0e49f309fd"`,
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
