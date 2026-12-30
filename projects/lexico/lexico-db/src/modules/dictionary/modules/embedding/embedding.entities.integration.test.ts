import "reflect-metadata";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AnalyticalIngestService,
  createDataSource,
} from "@codebase/persistence";
import {
  pauseCronJob,
  startPostgresContainer,
} from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../../../database/data-source.constants";

import { EMBEDDING_DIMENSIONS } from "./embedding.constants";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🔐 Private Constants

/** The analytical ingest's job: its database, then its schema. */
const JOB = "ingest_analytical_data/lexico_testing/lexico";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A full dictionary's lemmas. */
const DICTIONARY_LEMMAS = 53_257;

/** A vector of `size` random numbers for the row `n`, as SQL. */
const randomVector = (size: number): string =>
  `(SELECT array_agg(random()::real) FROM generate_series(1, ${size}) WHERE n IS NOT NULL)`;

// 🧪 Tests

describe("meaning vectors", { timeout: 60_000 }, () => {
  let analyticalIngestService: AnalyticalIngestService;

  let container: StartedPostgresContainer;
  let owner: DataSource;
  let admin: DataSource;

  beforeAll(async () => {
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    container = await startPostgresContainer({
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    owner = await createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...LEXICO_DATABASE_MIGRATIONS],
        project: "lexico",
      },
      container.environment,
    ).initialize();
    admin = await new DataSource({
      type: "postgres",
      ...container.admin,
    }).initialize();
    // DuckLake's background worker commits snapshots of its own, which can fail
    // an ingest it overlaps; the next run retries, but a test runs once.
    await admin.query("ALTER SYSTEM SET ducklake.maintenance_enabled = off");
    await admin.query("SELECT pg_reload_conf()");
    await deactivateJob();
    await owner.query(
      "INSERT INTO lexico.lexemes (lemma, part_of_speech) VALUES ('amor', 'noun'), ('odium', 'noun'), ('rosa', 'noun')",
    );
    await owner.query(
      `INSERT INTO lexico.lexeme_embeddings (lexeme_id, embedding, model, text_hash)
       SELECT id, ${randomVector(EMBEDDING_DIMENSIONS)}, 'first', lemma
       FROM lexico.lexemes, LATERAL (SELECT lemma AS n) AS named`,
    );
    await runJob();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await admin.destroy();
    await container.stop();
  });

  /** The tests run the job's command themselves, so the schedule must not. */
  async function deactivateJob(): Promise<void> {
    await pauseCronJob(container.admin, JOB);
  }

  async function jobCommand(): Promise<string> {
    const [job] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [JOB],
    );
    return job?.command ?? "missing job";
  }

  /** Runs what pg_cron would run, without waiting for its minute. */
  async function runJob(): Promise<void> {
    await owner.query(await jobCommand());
  }

  /** The vectors of the copy, then of the live lemmas' rows. */
  async function vectors(): Promise<[unknown[], unknown[]]> {
    return [
      await owner.query<unknown[]>(
        "SELECT lexeme_id, model, embedding FROM lexico_analytical.lexeme_embeddings ORDER BY lexeme_id",
      ),
      await owner.query<unknown[]>(
        `SELECT lexeme_id, model, embedding FROM lexico.lexeme_embeddings
         WHERE lexeme_id IN (SELECT id FROM lexico.lexemes WHERE deleted_at IS NULL)
         ORDER BY lexeme_id`,
      ),
    ];
  }

  async function count(table: string): Promise<number> {
    const [row] = await owner.query<{ total: number }[]>(
      `SELECT count(*)::int AS total FROM ${table}`,
    );
    return row?.total ?? -1;
  }

  it("copies each vector and its model", async () => {
    const [copied, source] = await vectors();

    expect(copied).toHaveLength(3);
    expect(copied).toStrictEqual(source);
  });

  it("compares the copies with a bound vector in DuckDB", async () => {
    const [stored] = await owner.query<{ embedding: number[] }[]>(
      "SELECT embedding FROM lexico.lexeme_embeddings WHERE text_hash = 'rosa'",
    );

    await expect(
      analyticalIngestService.query(
        owner,
        {
          sort: ["lemma"],
          sql: `SELECT * FROM (
             SELECT lemma, round(list_cosine_similarity(embedding, cast(lower($1) AS real[]))::numeric, 3)::float8 AS similarity
             FROM lexeme_embeddings JOIN lexemes ON lexemes.id = lexeme_embeddings.lexeme_id
             WHERE model = 'first' ORDER BY similarity DESC LIMIT 1) AS closest`,
        },
        [JSON.stringify(stored?.embedding)],
      ),
    ).resolves.toStrictEqual([{ lemma: "rosa", similarity: 1 }]);
  });

  it.each(["lexeme_embeddings", "query_embeddings"])(
    "refuses in %s a vector that is not of the dimensions, or has a null",
    async (table) => {
      const insert = async (vector: string): Promise<unknown> =>
        owner.query(
          table === "lexeme_embeddings"
            ? `INSERT INTO lexico.lexeme_embeddings (lexeme_id, embedding, model, text_hash)
               SELECT id, ${vector}, 'first', 'hash' FROM lexico.lexemes, LATERAL (SELECT id AS n) AS named
               WHERE lemma = 'amor' ON CONFLICT (lexeme_id) DO UPDATE SET embedding = excluded.embedding`
            : `INSERT INTO lexico.query_embeddings (words, model, embedding)
               SELECT 'love', 'first', ${vector} FROM (SELECT 1 AS n) AS named
               ON CONFLICT (words, model) DO UPDATE SET embedding = excluded.embedding`,
        );
      const constraint = `${table}_embedding_dimensions`;

      await expect(
        insert(randomVector(EMBEDDING_DIMENSIONS - 1)),
      ).rejects.toThrow(constraint);
      await expect(
        insert(randomVector(EMBEDDING_DIMENSIONS + 1)),
      ).rejects.toThrow(constraint);
      await expect(
        insert(`array_append(${randomVector(EMBEDDING_DIMENSIONS - 1)}, NULL)`),
      ).rejects.toThrow(constraint);
      await expect(
        insert(randomVector(EMBEDDING_DIMENSIONS)),
      ).resolves.toBeDefined();
    },
  );

  it("leaves a soft-deleted lemma's vector out of the copy until it is restored", async () => {
    await owner.query(
      "UPDATE lexico.lexemes SET deleted_at = now() WHERE lemma = 'odium'",
    );
    await runJob();

    await expect(count("lexico_analytical.lexeme_embeddings")).resolves.toBe(2);
    await expect(count("lexico.lexeme_embeddings")).resolves.toBe(3);

    await owner.query(
      "UPDATE lexico.lexemes SET deleted_at = NULL WHERE lemma = 'odium'",
    );
    await runJob();

    await expect(count("lexico_analytical.lexeme_embeddings")).resolves.toBe(3);
  });

  it("deletes a lemma's vector with the lemma, in both", async () => {
    await owner.query("DELETE FROM lexico.lexemes WHERE lemma = 'odium'");
    await runJob();

    const [copied, source] = await vectors();

    expect(copied).toHaveLength(2);
    expect(copied).toStrictEqual(source);
    await expect(count("lexico.lexeme_embeddings")).resolves.toBe(2);
  });

  it("copies a vector alone being written", async () => {
    await owner.query(
      "UPDATE lexico.lexeme_embeddings SET model = 'second' WHERE text_hash = 'rosa'",
    );
    await runJob();

    const [copied, source] = await vectors();

    expect(copied).toStrictEqual(source);
  });

  it(
    "ingests a full dictionary's vectors in the ingest's memory, and again when the files are lost",
    { timeout: 300_000 },
    async () => {
      await owner.query(
        `INSERT INTO lexico.lexemes (lemma, part_of_speech)
         SELECT 'lemma' || n, 'noun' FROM generate_series(1, ${DICTIONARY_LEMMAS - 2}) AS n`,
      );
      await owner.query(
        `INSERT INTO lexico.lexeme_embeddings (lexeme_id, embedding, model, text_hash)
         SELECT id, ${randomVector(EMBEDDING_DIMENSIONS)}, 'first', 'hash'
         FROM lexico.lexemes, LATERAL (SELECT id AS n) AS named
         WHERE lemma LIKE 'lemma%'`,
      );

      await runJob();

      await expect(count("lexico_analytical.lexeme_embeddings")).resolves.toBe(
        DICTIONARY_LEMMAS,
      );

      await admin.query<unknown[]>(
        "COPY (SELECT 1) TO PROGRAM 'rm -rf /var/lib/postgresql/data/ducklake/lexico_testing'",
      );
      await runJob();

      await expect(count("lexico_analytical.lexeme_embeddings")).resolves.toBe(
        DICTIONARY_LEMMAS,
      );
    },
  );

  it("leaves the database as before on revert, job included, and installs again", async () => {
    const installed = await jobCommand();

    // The sort key's and ingestion tables' migrations are newer than the vectors'.
    await owner.undoLastMigration();
    await owner.undoLastMigration();
    await owner.undoLastMigration();

    await expect(jobCommand()).resolves.toBe(
      installed.replace("'lexeme_embeddings', ", ""),
    );
    await expect(
      owner.query<unknown[]>(
        `SELECT to_regclass('lexico.lexeme_embeddings') AS source, to_regclass('lexico.query_embeddings') AS cache,
                to_regclass('lexico_analytical.lexeme_embeddings') AS copy,
                to_regclass('lexico_analytical.lexeme_embeddings_source') AS view,
                (SELECT count(*)::int FROM information_schema.routines WHERE routine_name = 'list_cosine_similarity') AS declared`,
      ),
    ).resolves.toStrictEqual([
      { cache: null, copy: null, declared: 0, source: null, view: null },
    ]);
    await expect(
      owner.query<unknown[]>(
        "SELECT key FROM ducklake.ducklake_metadata WHERE key = 'parquet_row_group_size'",
      ),
    ).resolves.toStrictEqual([]);
    await runJob();

    await owner.runMigrations({ transaction: "each" });
    await deactivateJob();

    await expect(jobCommand()).resolves.toBe(installed);
  });
});
