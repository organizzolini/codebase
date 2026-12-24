import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds each lemma's meaning vector and the query cache, and copies the vectors of live lemmas into `lexico_analytical`.
 */
export class Migration1798300000000 implements MigrationInterface {
  name = "Migration1798300000000";

  /** Sets the ingest job, replacing the one of its name, to copy `tables`. */
  private async scheduleIngest(
    queryRunner: QueryRunner,
    tables: string,
  ): Promise<void> {
    const { options } = queryRunner.dataSource;
    if (options.type !== "postgres") {
      throw new Error("The analytical ingest needs a Postgres data source");
    }
    const [{ database }] = (await queryRunner.query(
      "SELECT current_database() AS database",
    )) as [{ database: string }];
    // The name is pinned by cron.database_name in analytical.conf.
    const cron = new DataSource({
      ...options,
      database: "cron",
      entities: [],
      migrations: [],
      schema: "public",
      subscribers: [],
    });
    await cron.initialize();
    try {
      await cron.query(
        "SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/lexico', '* * * * *', $2, $1::text)",
        [
          database,
          `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL lexico_analytical.ingest_analytical_data('lexico', ARRAY[${tables}], only_if_changed => true)`,
        ],
      );
    } finally {
      await cron.destroy();
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "lexeme_embeddings" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "embedding" real array NOT NULL, "model" text NOT NULL, "text_hash" text NOT NULL, "lexeme_id" uuid NOT NULL, CONSTRAINT "lexeme_embeddings_natural_key" UNIQUE ("lexeme_id"), CONSTRAINT "lexeme_embeddings_embedding_dimensions" CHECK (cardinality(embedding) = 512 AND array_position(embedding, NULL) IS NULL), CONSTRAINT "PK_881ad3a3b52b98e35ea21692cc5" PRIMARY KEY ("id")); COMMENT ON COLUMN "lexeme_embeddings"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "lexeme_embeddings"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "lexeme_embeddings"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "lexeme_embeddings"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "lexeme_embeddings"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "lexeme_embeddings"."embedding" IS 'Meaning vector of the lemma'; COMMENT ON COLUMN "lexeme_embeddings"."model" IS 'Embedding model that made the vector'; COMMENT ON COLUMN "lexeme_embeddings"."text_hash" IS 'Hash of the text the vector was made from'; COMMENT ON COLUMN "lexeme_embeddings"."lexeme_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "lexeme_embeddings" IS 'The meaning vector of a dictionary entry'`,
    );
    await queryRunner.query(
      `CREATE TABLE "query_embeddings" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "embedding" real array NOT NULL, "model" text NOT NULL, "words" text NOT NULL, CONSTRAINT "query_embeddings_natural_key" UNIQUE ("words", "model"), CONSTRAINT "query_embeddings_embedding_dimensions" CHECK (cardinality(embedding) = 512 AND array_position(embedding, NULL) IS NULL), CONSTRAINT "PK_81951712081afd4b0c7c77ec1bd" PRIMARY KEY ("id")); COMMENT ON COLUMN "query_embeddings"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "query_embeddings"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "query_embeddings"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "query_embeddings"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "query_embeddings"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "query_embeddings"."embedding" IS 'Meaning vector of the query'; COMMENT ON COLUMN "query_embeddings"."model" IS 'Embedding model that made the vector'; COMMENT ON COLUMN "query_embeddings"."words" IS 'Normalized words of the query'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "query_embeddings" IS 'The meaning vector of a searched query'`,
    );
    await queryRunner.query(
      `ALTER TABLE "lexeme_embeddings" ADD CONSTRAINT "FK_322d1b69e006b5df50b4d1d0928" FOREIGN KEY ("lexeme_id") REFERENCES "lexemes"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `CREATE TABLE lexico_analytical.lexeme_embeddings (lexeme_id uuid, "model" text, embedding real[]) USING ducklake`,
    );
    // Default row groups hold a full dictionary's vectors at once, past the
    // ingest's memory. Set for the whole catalogue: DuckLake refuses it on a
    // table of this transaction, and a rebuilt table would lose it.
    await queryRunner.query(
      `CALL ducklake.set_option('parquet_row_group_size', 8192)`,
    );
    // What the ingest copies: the vectors of live lemmas only.
    await queryRunner.query(`CREATE VIEW lexico_analytical.lexeme_embeddings_source AS
      SELECT embeddings.lexeme_id, embeddings."model", embeddings.embedding
      FROM lexico.lexeme_embeddings AS embeddings
      INNER JOIN lexico.lexemes AS lexemes ON embeddings.lexeme_id = lexemes.id
      WHERE lexemes.deleted_at IS NULL`);
    // Postgres parses a query before DuckDB runs it, so needs this declaration.
    await queryRunner.query(`CREATE FUNCTION lexico_analytical.list_cosine_similarity(source real[], target real[]) RETURNS real
      LANGUAGE plpgsql AS $function$
      BEGIN RAISE EXCEPTION 'list_cosine_similarity runs only in DuckDB'; END
      $function$`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON lexico.lexeme_embeddings
      FOR EACH STATEMENT EXECUTE FUNCTION lexico_analytical.mark_analytical_change()`);
    await queryRunner.query(
      `INSERT INTO lexico_analytical.ingest_changes DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(
      queryRunner,
      "'inflections', 'lexeme_embeddings', 'lexemes'",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP FUNCTION lexico_analytical.list_cosine_similarity(real[], real[])`,
    );
    await queryRunner.query(
      `DROP VIEW lexico_analytical.lexeme_embeddings_source`,
    );
    await queryRunner.query(`DROP TABLE lexico_analytical.lexeme_embeddings`);
    // DuckLake has no call that removes an option.
    await queryRunner.query(
      `DELETE FROM ducklake.ducklake_metadata WHERE "key" = 'parquet_row_group_size' AND scope IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "query_embeddings"`);
    await queryRunner.query(`DROP TABLE "lexeme_embeddings"`);
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(queryRunner, "'inflections', 'lexemes'");
  }
}
