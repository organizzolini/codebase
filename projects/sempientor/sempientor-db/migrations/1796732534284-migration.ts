import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates the induced morpheme senses and the table assigning each morpheme occurrence to one. */
export class Migration1796732534284 implements MigrationInterface {
  name = "Migration1796732534284";

  /** Drops the foreign keys, indexes and tables in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "FK_15f9f92589ea4f6d2a6b7d82376"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" DROP CONSTRAINT "FK_11559e269c2c96221501df6f94f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" DROP CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8"`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."morphemization_parts_id_morpheme"`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morpheme_sense_members" IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."morpheme_sense_members_sense_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "sempientor"."morpheme_sense_members_morpheme_id"`,
    );
    await queryRunner.query(`DROP TABLE "morpheme_sense_members"`);
    await queryRunner.query(`COMMENT ON TABLE "morpheme_senses" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "sempientor"."morpheme_senses_id_morpheme"`,
    );
    await queryRunner.query(`DROP TABLE "morpheme_senses"`);
  }

  /** Creates both tables, their indexes and composite foreign keys. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "morpheme_senses" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "definition" text, "induced_model" text, "induced_version" text, "morpheme_id" uuid NOT NULL, "position" smallint NOT NULL, CONSTRAINT "morpheme_senses_morpheme_position" UNIQUE ("morpheme_id", "position"), CONSTRAINT "PK_32100ca2c3e370134af8baea5bc" PRIMARY KEY ("id")); COMMENT ON COLUMN "morpheme_senses"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "morpheme_senses"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "morpheme_senses"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "morpheme_senses"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "morpheme_senses"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "morpheme_senses"."definition" IS 'The induced definition of the sense, null until it is induced'; COMMENT ON COLUMN "morpheme_senses"."induced_model" IS 'The model that induced the definition, null until it is induced'; COMMENT ON COLUMN "morpheme_senses"."induced_version" IS 'The implementation that induced the definition, null if none'; COMMENT ON COLUMN "morpheme_senses"."morpheme_id" IS 'The morpheme this is a sense of'; COMMENT ON COLUMN "morpheme_senses"."position" IS 'Zero-based place of the sense among its morpheme''s senses'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "morpheme_senses_id_morpheme" ON "morpheme_senses"  ("id", "morpheme_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morpheme_senses" IS 'One induced sense of a morpheme, with its induced definition'`,
    );
    await queryRunner.query(
      `CREATE TABLE "morpheme_sense_members" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "morpheme_id" uuid NOT NULL, "morphemization_part_id" uuid NOT NULL, "sense_id" uuid NOT NULL, CONSTRAINT "morpheme_sense_members_morphemization_part" UNIQUE ("morphemization_part_id"), CONSTRAINT "PK_7b34c719951455bc3243144f837" PRIMARY KEY ("id")); COMMENT ON COLUMN "morpheme_sense_members"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "morpheme_sense_members"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "morpheme_sense_members"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "morpheme_sense_members"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "morpheme_sense_members"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "morpheme_sense_members"."morpheme_id" IS 'The morpheme both the part and the sense are of'; COMMENT ON COLUMN "morpheme_sense_members"."morphemization_part_id" IS 'The occurrence of the morpheme in a word'; COMMENT ON COLUMN "morpheme_sense_members"."sense_id" IS 'The induced sense the occurrence realizes'`,
    );
    await queryRunner.query(
      `CREATE INDEX "morpheme_sense_members_morpheme_id" ON "morpheme_sense_members"  ("morpheme_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "morpheme_sense_members_sense_id" ON "morpheme_sense_members"  ("sense_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morpheme_sense_members" IS 'The induced sense of a morpheme realized by one word''s occurrence'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "morphemization_parts_id_morpheme" ON "morphemization_parts"  ("id", "morpheme_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD CONSTRAINT "FK_da4d267783929b0f7d95e5e58c8" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "FK_11559e269c2c96221501df6f94f" FOREIGN KEY ("morphemization_part_id", "morpheme_id") REFERENCES "morphemization_parts"("id","morpheme_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members" ADD CONSTRAINT "FK_15f9f92589ea4f6d2a6b7d82376" FOREIGN KEY ("sense_id", "morpheme_id") REFERENCES "morpheme_senses"("id","morpheme_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
