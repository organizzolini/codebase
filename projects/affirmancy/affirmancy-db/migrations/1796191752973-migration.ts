import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the body region, hand region, hand phalanx, palm line, sin, virtue and
 * angelic choir tables and the finger and choir sphere lookups. The timeouts
 * squawk requires are added by hand.
 */

export class Migration1796191752973 implements MigrationInterface {
  name = "Migration1796191752973";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "body_regions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "subject_id" uuid NOT NULL, "sign_id" uuid NOT NULL, CONSTRAINT "body_region_sign" UNIQUE ("sign_id"), CONSTRAINT "REL_0eefaceb30cabc7eb2ef3cc237" UNIQUE ("subject_id"), CONSTRAINT "PK_1619263684e2d3a6f7036757b51" PRIMARY KEY ("id")); COMMENT ON COLUMN "body_regions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "body_regions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "body_regions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "body_regions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "body_regions"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "body_regions"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "body_regions"."sign_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "body_regions" IS 'The typed row of a body region subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "angelic_choirs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "latin_name" character varying(64) NOT NULL, "subject_id" uuid NOT NULL, "sphere_id" uuid NOT NULL, CONSTRAINT "REL_0bdfbbd2b5e3bf086cdfc54472" UNIQUE ("subject_id"), CONSTRAINT "PK_c180538752a8d097255bc8a2a96" PRIMARY KEY ("id")); COMMENT ON COLUMN "angelic_choirs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choirs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "angelic_choirs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "angelic_choirs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "angelic_choirs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "angelic_choirs"."latin_name" IS 'The Latin name of the choir (e.g. ''Seraphini'')'; COMMENT ON COLUMN "angelic_choirs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "angelic_choirs"."sphere_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "angelic_choirs" IS 'The typed row of an angelic choir subject'`,
    );
    await queryRunner.query(
      `CREATE TABLE "choir_spheres" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_14eb254d6d20ed03fb552d78084" UNIQUE ("name"), CONSTRAINT "PK_c74fb2b86dfa3753a3a94be43bc" PRIMARY KEY ("id")); COMMENT ON COLUMN "choir_spheres"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "choir_spheres"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "choir_spheres"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "choir_spheres"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "choir_spheres"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "choir_spheres"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "choir_spheres"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "choir_spheres"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "choir_spheres"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "choir_spheres"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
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
      `CREATE TABLE "hand_fingers" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "emoji" character varying(32), "link" text, "meaning" text, "symbol" character varying(32), "name" character varying(64) NOT NULL, CONSTRAINT "UQ_760ced991fb72a8e90435d56ad6" UNIQUE ("name"), CONSTRAINT "PK_c7f4110f745e66b6d2ba8d0c5e4" PRIMARY KEY ("id")); COMMENT ON COLUMN "hand_fingers"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "hand_fingers"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "hand_fingers"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "hand_fingers"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "hand_fingers"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "hand_fingers"."emoji" IS 'The emoji, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."link" IS 'The full URL of a page that explains the row'; COMMENT ON COLUMN "hand_fingers"."meaning" IS 'What the row means or stands for, in a phrase'; COMMENT ON COLUMN "hand_fingers"."symbol" IS 'The typographic symbol or glyph, with any variation selector kept'; COMMENT ON COLUMN "hand_fingers"."name" IS 'The value''s display name (e.g. ''Spring'')'`,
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
      `ALTER TABLE "body_regions" ADD CONSTRAINT "FK_0eefaceb30cabc7eb2ef3cc237c" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "body_regions" ADD CONSTRAINT "FK_cb0fc8fdd214f71cdfc1a01ddda" FOREIGN KEY ("sign_id") REFERENCES "astrology_signs"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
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
      `ALTER TABLE "body_regions" DROP CONSTRAINT "FK_cb0fc8fdd214f71cdfc1a01ddda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "body_regions" DROP CONSTRAINT "FK_0eefaceb30cabc7eb2ef3cc237c"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "palm_lines" IS NULL`);
    await queryRunner.query(`DROP TABLE "palm_lines"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_regions" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_regions"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_phalanxes" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_phalanxes"`);
    await queryRunner.query(`COMMENT ON TABLE "hand_fingers" IS NULL`);
    await queryRunner.query(`DROP TABLE "hand_fingers"`);
    await queryRunner.query(`COMMENT ON TABLE "virtues" IS NULL`);
    await queryRunner.query(`DROP TABLE "virtues"`);
    await queryRunner.query(`COMMENT ON TABLE "sins" IS NULL`);
    await queryRunner.query(`DROP TABLE "sins"`);
    await queryRunner.query(`COMMENT ON TABLE "choir_spheres" IS NULL`);
    await queryRunner.query(`DROP TABLE "choir_spheres"`);
    await queryRunner.query(`COMMENT ON TABLE "angelic_choirs" IS NULL`);
    await queryRunner.query(`DROP TABLE "angelic_choirs"`);
    await queryRunner.query(`COMMENT ON TABLE "body_regions" IS NULL`);
    await queryRunner.query(`DROP TABLE "body_regions"`);
  }
}
