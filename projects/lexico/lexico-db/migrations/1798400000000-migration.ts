import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the tables of the scraped Wiktionary pages, library source files and cleaned library texts.
 */
export class Migration1798400000000 implements MigrationInterface {
  name = "Migration1798400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "library_sources" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "content" text NOT NULL, "path" text NOT NULL, "source" text NOT NULL, CONSTRAINT "library_sources_natural_key" UNIQUE ("source", "path"), CONSTRAINT "PK_db16f892d2822f7888e180470e2" PRIMARY KEY ("id")); COMMENT ON COLUMN "library_sources"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "library_sources"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "library_sources"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "library_sources"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "library_sources"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "library_sources"."content" IS 'The file as scraped'; COMMENT ON COLUMN "library_sources"."path" IS 'Where the file sits within its source'; COMMENT ON COLUMN "library_sources"."source" IS 'The library source it was scraped from'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "library_sources" IS 'A file scraped from a library source'`,
    );
    await queryRunner.query(
      `CREATE TABLE "library_texts" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "author" text NOT NULL, "content" text NOT NULL, "path" text NOT NULL, "source" text NOT NULL, CONSTRAINT "library_texts_natural_key" UNIQUE ("source", "author", "path"), CONSTRAINT "PK_271349f2e176cb3a8dc22f988de" PRIMARY KEY ("id")); COMMENT ON COLUMN "library_texts"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "library_texts"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "library_texts"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "library_texts"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "library_texts"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "library_texts"."author" IS 'The author the text is filed under'; COMMENT ON COLUMN "library_texts"."content" IS 'The text as markdown'; COMMENT ON COLUMN "library_texts"."path" IS 'Where the text sits under its author'; COMMENT ON COLUMN "library_texts"."source" IS 'The library source the text came from'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "library_texts" IS 'A cleaned text of a library source'`,
    );
    await queryRunner.query(
      `CREATE TABLE "wiktionary_pages" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "category" text NOT NULL, "href" text NOT NULL, "html" text NOT NULL, "word" text NOT NULL, CONSTRAINT "wiktionary_pages_natural_key" UNIQUE ("word"), CONSTRAINT "PK_f62a7f3d94d087f8dd22d367f26" PRIMARY KEY ("id")); COMMENT ON COLUMN "wiktionary_pages"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "wiktionary_pages"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "wiktionary_pages"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "wiktionary_pages"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "wiktionary_pages"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "wiktionary_pages"."category" IS 'The Wiktionary category the word was listed in'; COMMENT ON COLUMN "wiktionary_pages"."href" IS 'The page''s link on Wiktionary'; COMMENT ON COLUMN "wiktionary_pages"."html" IS 'The page''s HTML'; COMMENT ON COLUMN "wiktionary_pages"."word" IS 'The word the page is for'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "wiktionary_pages" IS 'A scraped Wiktionary page'`,
    );
    await queryRunner.query(
      `CREATE INDEX "wiktionary_pages_word_order" ON "wiktionary_pages" ((lower("word") COLLATE "C"), ("word" COLLATE "C"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP TABLE "wiktionary_pages"`);
    await queryRunner.query(`DROP TABLE "library_texts"`);
    await queryRunner.query(`DROP TABLE "library_sources"`);
  }
}
