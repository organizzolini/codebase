import type { MigrationInterface, QueryRunner } from "typeorm";

/** Creates and drops the morphemes and the ordered morphemizations that link attested words to them. */
export class Migration1796692136408 implements MigrationInterface {
  name = "Migration1796692136408";

  /** Drops the foreign keys, tables and enum types in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" DROP CONSTRAINT "FK_d0bdc05b9bdf856eca9f558c120"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" DROP CONSTRAINT "FK_42d77a943cc0cd7daa6c0a86979"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemizations" DROP CONSTRAINT "FK_6e521bc9f1bd6c3fb1ad83830a6"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "morphemization_parts" IS NULL`);
    await queryRunner.query(`DROP TABLE "morphemization_parts"`);
    await queryRunner.query(`COMMENT ON TABLE "morphemizations" IS NULL`);
    await queryRunner.query(`DROP TABLE "morphemizations"`);
    await queryRunner.query(`DROP TYPE "sempientor"."morphemization_status"`);
    await queryRunner.query(`COMMENT ON TABLE "morphemes" IS NULL`);
    await queryRunner.query(`DROP TABLE "morphemes"`);
    await queryRunner.query(`DROP TYPE "sempientor"."morpheme_kind"`);
  }

  /** Creates the morpheme, morphemization and part tables, their enums, keys and comments. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."morpheme_kind" AS ENUM('circumfix', 'infix', 'interfix', 'prefix', 'root', 'suffix')`,
    );
    await queryRunner.query(
      `CREATE TABLE "morphemes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "form" text NOT NULL, "kind" "sempientor"."morpheme_kind" NOT NULL, "language" text NOT NULL DEFAULT 'en', CONSTRAINT "morphemes_natural_key" UNIQUE ("language", "form", "kind"), CONSTRAINT "PK_f88152d2739572541cbf2833ddb" PRIMARY KEY ("id")); COMMENT ON COLUMN "morphemes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "morphemes"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "morphemes"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "morphemes"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "morphemes"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "morphemes"."form" IS 'The spelling of the morpheme, without hyphens'; COMMENT ON COLUMN "morphemes"."kind" IS 'The kind of position the morpheme occupies in a word'; COMMENT ON COLUMN "morphemes"."language" IS 'The language code of the morpheme, such as en'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morphemes" IS 'A morpheme: a form in a language, of one kind of position'`,
    );
    await queryRunner.query(
      `CREATE TYPE "sempientor"."morphemization_status" AS ENUM('decomposed', 'unmorphemized')`,
    );
    await queryRunner.query(
      `CREATE TABLE "morphemizations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "alternative" smallint NOT NULL DEFAULT '0', "status" "sempientor"."morphemization_status" NOT NULL, "word_id" uuid NOT NULL, CONSTRAINT "morphemizations_word_alternative" UNIQUE ("word_id", "alternative"), CONSTRAINT "PK_b17a3d32e7c62be0c662374f54f" PRIMARY KEY ("id")); COMMENT ON COLUMN "morphemizations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "morphemizations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "morphemizations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "morphemizations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "morphemizations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "morphemizations"."alternative" IS 'Zero-based place of the reading among the word''s alternatives'; COMMENT ON COLUMN "morphemizations"."status" IS 'Whether the source decomposed the word or left it unmorphemized'; COMMENT ON COLUMN "morphemizations"."word_id" IS 'The word this morphemization decomposes'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morphemizations" IS 'One decomposition of a word into morphemes, or a record it has none'`,
    );
    await queryRunner.query(
      `CREATE TABLE "morphemization_parts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "morpheme_id" uuid NOT NULL, "morphemization_id" uuid NOT NULL, "position" smallint NOT NULL, CONSTRAINT "morphemization_parts_morphemization_position" UNIQUE ("morphemization_id", "position"), CONSTRAINT "PK_de877c030072e9001b08620ad5e" PRIMARY KEY ("id")); COMMENT ON COLUMN "morphemization_parts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "morphemization_parts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "morphemization_parts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "morphemization_parts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "morphemization_parts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "morphemization_parts"."morpheme_id" IS 'The morpheme occupying this place'; COMMENT ON COLUMN "morphemization_parts"."morphemization_id" IS 'The morphemization this morpheme belongs to'; COMMENT ON COLUMN "morphemization_parts"."position" IS 'Zero-based place of the morpheme in word order'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "morphemization_parts" IS 'One morpheme of a morphemization, at its place in word order'`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemizations" ADD CONSTRAINT "FK_6e521bc9f1bd6c3fb1ad83830a6" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" ADD CONSTRAINT "FK_42d77a943cc0cd7daa6c0a86979" FOREIGN KEY ("morpheme_id") REFERENCES "morphemes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "morphemization_parts" ADD CONSTRAINT "FK_d0bdc05b9bdf856eca9f558c120" FOREIGN KEY ("morphemization_id") REFERENCES "morphemizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
